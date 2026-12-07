import { PHASES, type PhaseId, type PhaseScore, type AgentId } from '@/domain/data'

export type Role = 'sysadmin' | 'orgadmin' | 'colaborador'
export const ROLE_LABEL: Record<Role, string> = {
  sysadmin: 'Administrador del sistema',
  orgadmin: 'Administrador de organización',
  colaborador: 'Colaborador',
}
export const ROLE_SHORT: Record<Role, string> = {
  sysadmin: 'Admin sistema',
  orgadmin: 'Admin organización',
  colaborador: 'Colaborador',
}
export const ALL_PHASES = PHASES.map((p) => p.id)
export const AVATAR_COLORS = ['#7c3aed', '#ea580c', '#2563eb', '#16a34a', '#e11d48', '#0891b2', '#c026d3']

export interface Prefs {
  notify: boolean
  motion: boolean
  tips: boolean
}
export interface User {
  name: string
  email: string
  password: string
  system?: boolean
  orgIds: string[]
  activeOrg: string | null
  status: 'activo' | 'suspendido'
  lastSeen: string
  color: string
  title: string
  prefs: Prefs
}
export interface Member {
  id: string
  name: string
  email: string
  role: 'orgadmin' | 'colaborador'
  phases: PhaseId[]
  status: 'activo' | 'pendiente'
}
export interface Assessment {
  id: string
  date: string
  by: string
  phases: PhaseId[]
  answers: Record<string, number>
  stack: Record<string, string>
  scores: Partial<Record<PhaseId, PhaseScore>>
}
export interface PlanItem {
  id: string
  qid: string
  phase: PhaseId
  status: 'pendiente' | 'en curso' | 'hecha'
  owner: string
  due: string
  tool: string
}
export interface Proposal {
  id: string
  tool: string
  by: string
  note: string
  votes: string[]
}
export interface StackEntry {
  adopted?: { tool: string; by: string; how: 'caracterización' | 'votación' | 'decisión'; date: string }
  proposals: Proposal[]
}
export interface Draft {
  answers: Record<string, number>
  stack: Record<string, string>
  phases: PhaseId[]
  touched: string
}
export interface Activity {
  id: string
  text: string
  by: string
  date: string
  kind: 'plan' | 'diag' | 'team' | 'stack' | 'chat'
}
export interface ProcessCtx {
  kind: string
  lang: string
  hosting: string
  notes: string
}
export interface Org {
  id: string
  name: string
  sector: string
  size: string
  members: Member[]
  assessments: Assessment[]
  plan: PlanItem[]
  stack: Record<string, StackEntry>
  drafts: Record<string, Draft>
  ctx: ProcessCtx
  activity: Activity[]
}
export interface Msg {
  id: string
  role: 'user' | 'agent'
  agent?: AgentId
  text: string
  sources?: { doc: string; frag: string }[]
  feedback?: 'up' | 'down'
}
export interface Chat {
  id: string
  name: string
  phase: PhaseId
  messages: Msg[]
  updated: string
  floating?: boolean
}
export interface UserData {
  chats: Chat[]
  read: string[]
}
export interface KDoc {
  id: string
  name: string
  type: string
  collection: string
  chunks: number
  status: 'indexado' | 'procesando' | 'error'
  date: string
  owner: string
  version: string
}
export interface RagCfg {
  chunk: number
  overlap: number
  topK: number
  rerank: boolean
  hybrid: number
}

export interface DB {
  users: User[]
  session: string | null
  orgs: Record<string, Org>
  userData: Record<string, UserData>
  docs: KDoc[]
  rag: RagCfg
}

export const uid = () => Math.random().toString(36).slice(2, 9)
export const emptyDraft = (phases: PhaseId[] = ALL_PHASES): Draft => ({ answers: {}, stack: {}, phases, touched: '' })