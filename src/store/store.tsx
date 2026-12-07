import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PhaseId, PhaseScore } from '@/domain/data'
import { createSeedDatabase, makeUser } from '@/mock/seed'
import {
  ALL_PHASES,
  emptyDraft,
  uid,
  type Activity,
  type Assessment,
  type DB,
  type Draft,
  type KDoc,
  type Member,
  type Org,
  type RagCfg,
  type Role,
  type User,
  type UserData,
} from './types'

export type {
  Activity,
  Assessment,
  Chat,
  Draft,
  KDoc,
  Member,
  Msg,
  Org,
  PlanItem,
  Prefs,
  Proposal,
  ProcessCtx,
  RagCfg,
  Role,
  StackEntry,
  User,
  UserData,
} from './types'
export { ALL_PHASES, AVATAR_COLORS, ROLE_LABEL, ROLE_SHORT, emptyDraft, uid } from './types'
export { makeUser } from '@/mock/seed'

const KEY = 'ema-devops-v3'

/** Estado vigente por fase: último envío que incluya la fase y el inmediatamente anterior. */
export function phaseState(list: Assessment[], phases: PhaseId[]) {
  const scores: Partial<Record<PhaseId, PhaseScore>> = {},
    prev: Partial<Record<PhaseId, PhaseScore>> = {},
    dates: Partial<Record<PhaseId, string>> = {}
  for (const p of phases) {
    const has = list.filter((a) => a.phases.includes(p) && a.scores[p])
    const l = has[has.length - 1],
      b = has[has.length - 2]
    if (l) {
      scores[p] = l.scores[p]
      dates[p] = l.date
    }
    if (b) prev[p] = b.scores[p]
  }
  return { scores, prev, dates, evaluated: phases.filter((p) => scores[p]) }
}

export const latestAnswers = (list: Assessment[]) => {
  const a: Record<string, number> = {},
    s: Record<string, string> = {}
  list.forEach((x) => {
    Object.assign(a, x.answers)
    Object.assign(s, x.stack)
  })
  return { answers: a, stack: s }
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignorar */
  }
  return createSeedDatabase()
}

interface Store {
  db: DB
  user: User | null
  org: Org | undefined
  member: Member | undefined
  role: Role | null
  phases: PhaseId[]
  draft: Draft
  me: UserData
  docs: KDoc[]
  rag: RagCfg
  isAdmin: boolean
  setSession: (email: string | null) => void
  addUser: (u: User) => void
  findUser: (email: string) => User | undefined
  updateUser: (patch: Partial<User>) => void
  updateUsers: (fn: (u: User[]) => User[]) => void
  updateOrg: (fn: (o: Org) => Org) => void
  updateMe: (fn: (d: UserData) => UserData) => void
  updateDraft: (fn: (d: Draft) => Draft) => void
  logActivity: (text: string, kind: Activity['kind']) => void
  createOrg: (o: { name: string; sector: string; size: string }) => void
  switchOrg: (id: string) => void
  acceptInvite: (memberId: string, name: string, password: string) => User | null
  updateDocs: (fn: (d: KDoc[]) => KDoc[]) => void
  setRag: (r: RagCfg) => void
  reset: () => void
}
const Ctx = createContext<Store>(null as never)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      /* cuota */
    }
  }, [db])
  const user = db.users.find((u) => u.email === db.session) ?? null
  const org = user?.activeOrg ? db.orgs[user.activeOrg] : undefined
  const member = org?.members.find((m) => m.email === user?.email)
  const role: Role | null = !user ? null : user.system ? 'sysadmin' : (member?.role ?? 'orgadmin')
  const phases: PhaseId[] = role === 'sysadmin' ? [] : role === 'colaborador' ? member!.phases : ALL_PHASES
  const draft = (org && user && org.drafts[user.email]) || emptyDraft(phases)
  const me = (user && db.userData[user.email]) || { chats: [], read: [] }

  const setSession = useCallback(
    (email: string | null) =>
      setDb((d) => ({
        ...d,
        session: email,
        users: email ? d.users.map((u) => (u.email === email ? { ...u, lastSeen: new Date().toISOString() } : u)) : d.users,
      })),
    [],
  )
  const addUser = useCallback((u: User) => setDb((d) => ({ ...d, users: [...d.users, u] })), [])
  const findUser = useCallback((email: string) => db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()), [db.users])
  const updateUser = useCallback(
    (patch: Partial<User>) => setDb((d) => ({ ...d, users: d.users.map((u) => (u.email === d.session ? { ...u, ...patch } : u)) })),
    [],
  )
  const updateUsers = useCallback((fn: (u: User[]) => User[]) => setDb((d) => ({ ...d, users: fn(d.users) })), [])
  const updateOrg = useCallback((fn: (o: Org) => Org) => {
    setDb((d) => {
      const u = d.users.find((x) => x.email === d.session)
      if (!u?.activeOrg || !d.orgs[u.activeOrg]) return d
      return { ...d, orgs: { ...d.orgs, [u.activeOrg]: fn(d.orgs[u.activeOrg]) } }
    })
  }, [])
  const updateMe = useCallback(
    (fn: (d: UserData) => UserData) =>
      setDb((d) =>
        d.session
          ? { ...d, userData: { ...d.userData, [d.session]: fn(d.userData[d.session] ?? { chats: [], read: [] }) } }
          : d,
      ),
    [],
  )
  const updateDraft = useCallback((fn: (x: Draft) => Draft) => {
    setDb((d) => {
      const u = d.users.find((x) => x.email === d.session)
      if (!u?.activeOrg) return d
      const o = d.orgs[u.activeOrg]
      return {
        ...d,
        orgs: { ...d.orgs, [o.id]: { ...o, drafts: { ...o.drafts, [u.email]: fn(o.drafts[u.email] ?? emptyDraft()) } } },
      }
    })
  }, [])
  const logActivity = useCallback((text: string, kind: Activity['kind']) => {
    setDb((d) => {
      const u = d.users.find((x) => x.email === d.session)
      if (!u?.activeOrg) return d
      const o = d.orgs[u.activeOrg]
      return {
        ...d,
        orgs: {
          ...d.orgs,
          [o.id]: {
            ...o,
            activity: [{ id: uid(), text, kind, by: u.name, date: new Date().toISOString() }, ...o.activity].slice(0, 30),
          },
        },
      }
    })
  }, [])
  const createOrg = useCallback((x: { name: string; sector: string; size: string }) => {
    setDb((d) => {
      const u = d.users.find((y) => y.email === d.session)!
      const id = uid()
      const o: Org = {
        id,
        ...x,
        members: [{ id: uid(), name: u.name, email: u.email, role: 'orgadmin', phases: ALL_PHASES, status: 'activo' }],
        assessments: [],
        plan: [],
        stack: {},
        drafts: {},
        ctx: { kind: '', lang: '', hosting: '', notes: '' },
        activity: [],
      }
      return {
        ...d,
        orgs: { ...d.orgs, [id]: o },
        users: d.users.map((y) => (y.email === u.email ? { ...y, orgIds: [...y.orgIds, id], activeOrg: id } : y)),
      }
    })
  }, [])
  const switchOrg = useCallback(
    (id: string) => setDb((d) => ({ ...d, users: d.users.map((u) => (u.email === d.session ? { ...u, activeOrg: id } : u)) })),
    [],
  )
  const acceptInvite = useCallback(
    (memberId: string, name: string, password: string) => {
      const o = Object.values(db.orgs).find((x) => x.members.some((m) => m.id === memberId))
      if (!o) return null
      const m = o.members.find((x) => x.id === memberId)!
      const u = makeUser(name, m.email, password, { orgIds: [o.id], activeOrg: o.id })
      setDb((d) => ({
        ...d,
        users: [...d.users.filter((x) => x.email !== m.email), u],
        orgs: {
          ...d.orgs,
          [o.id]: { ...o, members: o.members.map((x) => (x.id === memberId ? { ...x, name, status: 'activo' } : x)) },
        },
      }))
      return u
    },
    [db.orgs],
  )
  const updateDocs = useCallback((fn: (d: KDoc[]) => KDoc[]) => setDb((d) => ({ ...d, docs: fn(d.docs) })), [])
  const setRag = useCallback((r: RagCfg) => setDb((d) => ({ ...d, rag: r })), [])
  const reset = useCallback(() => setDb(createSeedDatabase()), [])

  const value = useMemo(
    () => ({
      db,
      user,
      org,
      member,
      role,
      phases,
      draft,
      me,
      docs: db.docs,
      rag: db.rag,
      isAdmin: role === 'orgadmin',
      setSession,
      addUser,
      findUser,
      updateUser,
      updateUsers,
      updateOrg,
      updateMe,
      updateDraft,
      logActivity,
      createOrg,
      switchOrg,
      acceptInvite,
      updateDocs,
      setRag,
      reset,
    }),
    [
      db,
      user,
      org,
      member,
      role,
      phases,
      draft,
      me,
      setSession,
      addUser,
      findUser,
      updateUser,
      updateUsers,
      updateOrg,
      updateMe,
      updateDraft,
      logActivity,
      createOrg,
      switchOrg,
      acceptInvite,
      updateDocs,
      setRag,
      reset,
    ],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}