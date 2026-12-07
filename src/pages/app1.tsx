import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, CalendarClock, CheckCircle2, ClipboardCheck, Copy, Download, Layers, Lightbulb, Loader2, MessagesSquare, Play, RotateCcw, Save, Target, TrendingUp, TriangleAlert, Users, Wrench, ListChecks, Activity as ActivityIcon } from 'lucide-react'
import { Link, useRouter, usePageMeta } from '@/routing/router'
import { ALL_PRACTICES, ALL_QUESTIONS, LEVEL_STYLE, PCOL, PHASES, SCALE, computeScores, phaseOf, phaseRanges, practiceScore, questionById, targetPct, type PhaseId, type Practice, type Question } from '@/domain/data'
import { latestAnswers, phaseState, uid, useStore, type Assessment, type PlanItem } from '@/store'
import { FloatingAgent } from '@/services/agent'
import { Badge, Button, Card, CountUp, Empty, Help, Overlay, PageHeader, Tip, cn, fmtDate, useUI } from '../components/ui'
import { Donut, GapBars, PlanBars, Radar, Ring, TrendChart } from '../components/visuals'

const STACK_QS = ALL_QUESTIONS.filter((q) => q.stack)
const ago = (iso: string) => { const d = (Date.now() - new Date(iso).getTime()) / 3600000; return d < 1 ? 'hace minutos' : d < 24 ? `hace ${Math.round(d)} h` : fmtDate(iso) }

/* ───────────── Panel ───────────── */
export function Dashboard() {
  usePageMeta('Panel', 'Resumen de su organización, diagnóstico y plan de mejora.', true)
  const { user, org, role, phases, draft, me } = useStore()
  const st = useMemo(() => phaseState(org?.assessments ?? [], phases), [org, phases])
  const plan = (org?.plan ?? []).filter((p) => phases.includes(p.phase))
  const done = plan.filter((p) => p.status === 'hecha').length
  const pct = plan.length ? Math.round((done / plan.length) * 100) : 0
  const answered = Object.keys(draft.answers).length
  const { answers } = latestAnswers(org?.assessments ?? [])
  const mine = ALL_QUESTIONS.filter((q) => phases.includes(q.phase))
  const respondidas = mine.filter((q) => answers[q.id] !== undefined).length
  const adopted = STACK_QS.filter((q) => org?.stack[q.id]?.adopted).length
  const undecided = Object.values(org?.stack ?? {}).filter((s) => !s.adopted && s.proposals.length).length
  const next = !org
    ? { t: 'Cree la organización de su empresa', d: 'Es el primer paso para invitar a su equipo y guardar su diagnóstico.', to: '/app/organizacion', cta: 'Crear organización', i: Building2 }
    : answered > 0 ? { t: 'Retome su caracterización', d: `Lleva ${answered} respuestas guardadas. Continúe donde quedó.`, to: '/app/caracterizacion/evaluar', cta: 'Continuar', i: Play }
    : !st.evaluated.length ? { t: 'Realice su primera caracterización', d: 'Es el punto de partida para calcular su nivel en cada fase.', to: '/app/caracterizacion', cta: 'Comenzar', i: ClipboardCheck }
    : { t: 'Convierta su diagnóstico en acciones', d: 'Elija las prácticas que quiere fortalecer y llévelas a su plan.', to: '/app/diagnostico', cta: 'Ver diagnóstico', i: Target }
  const I = next.i
  const weakest = st.evaluated.length ? [...st.evaluated].sort((a, b) => st.scores[a]!.pct - st.scores[b]!.pct)[0] : null
  const tipQ = weakest ? questionById([...phaseOf(weakest).practices].sort((a, b) => { const x = practiceScore(a, answers), y = practiceScore(b, answers); return x.score / x.max - y.score / y.max })[0].id) : null
  const stats = [
    { l: 'Prácticas respondidas', n: respondidas, of: mine.length, i: ClipboardCheck, c: PCOL.DES },
    { l: 'Acciones abiertas', n: plan.length - done, of: plan.length, i: ListChecks, c: PCOL.PRU },
    { l: 'Herramientas adoptadas', n: adopted, of: STACK_QS.length, i: Wrench, c: PCOL.LIB },
    { l: 'Integrantes activos', n: org?.members.filter((m) => m.status === 'activo').length ?? 0, of: org?.members.length ?? 0, i: Users, c: PCOL.COD },
  ]
  const due = plan.filter((p) => p.status !== 'hecha' && p.due).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4)
  return (
    <>
      <PageHeader eyebrow={role === 'colaborador' ? `Colaborador · ${org?.name ?? ''}` : org?.name ?? 'Sin organización'} title={`Hola, ${user!.name.split(' ')[0]}`} text={role === 'colaborador' ? `Usted trabaja en ${phases.length} fases: ${phases.map((p) => phaseOf(p).name).join(', ')}.` : 'Este es el estado de su proceso de mejora.'} />
      <div className="anim-up relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1e1b4b] via-[#3b0764] to-[#7c2d12] p-8 text-white sm:p-10">
        <div aria-hidden="true" className="anim-aurora absolute -right-16 -top-16 size-72 rounded-full bg-coral/40 blur-3xl" /><div aria-hidden="true" className="anim-orbit absolute -bottom-24 right-24 size-64 rounded-full border border-dashed border-white/20" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex max-w-xl items-start gap-5"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15"><I /></span>
            <div><p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orange-300">Siguiente paso</p><h2 className="mt-2 text-2xl sm:text-3xl">{next.t}</h2><p className="mt-2 text-sm text-violet-100">{next.d}</p></div></div>
          <Button to={next.to} size="lg" className="!bg-white !text-ink hover:!bg-orange-100" iconRight={<ArrowRight size={17} />}>{next.cta}</Button>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map((s, i) => { const Ic = s.i; return (
        <Card key={s.l} hover className="anim-up !p-5" ><div style={{ animationDelay: `${i * 70}ms` }}><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-2xl transition group-hover:rotate-6" style={{ background: s.c.t, color: s.c.c }}><Ic size={20} /></span><span className="font-mono text-xs text-slate-500">de {s.of}</span></div><p className="mt-4 font-mono text-4xl font-semibold"><CountUp to={s.n} /></p><p className="text-sm text-slate-600">{s.l}</p></div></Card>) })}</div>

      {phases.length > 0 && (
        <section className="mt-10" aria-labelledby="fases"><div className="mb-5 flex items-end justify-between"><h2 id="fases" className="text-xl">{role === 'colaborador' ? 'Mis fases' : 'Sus ocho fases'}</h2><Link to="/app/diagnostico" className="flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Diagnóstico completo <ArrowUpRight size={14} /></Link></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{phases.map((p, i) => { const s = st.scores[p], c = PCOL[p]; return (
            <Link key={p} to="/app/diagnostico" style={{ animationDelay: `${i * 60}ms`, background: c.t, borderColor: c.c + '55' }} className="anim-up group relative overflow-hidden rounded-[1.75rem] border-2 p-5 transition duration-300 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift">
              <span aria-hidden="true" className="absolute -right-6 -top-6 size-24 rounded-full opacity-20 transition duration-500 group-hover:scale-150" style={{ background: c.c }} />
              <div className="relative flex items-start justify-between"><div><p className="font-mono text-[11px] font-bold" style={{ color: c.d }}>{p}</p><p className="mt-1 text-lg font-semibold">{phaseOf(p).name}</p></div>{s ? <Ring pct={s.pct} size={58} stroke={6} /> : <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">Sin evaluar</span>}</div>
              {s && <Badge className={cn('relative mt-4', LEVEL_STYLE[s.level].chip)}>{s.level}</Badge>}</Link>) })}</div></section>)}

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="!p-7">
          <div className="mb-5 flex items-center gap-2"><Lightbulb className="text-coral" size={20} /><h2 className="text-lg">Recomendación del día</h2></div>
          {tipQ && weakest ? (<div className="rounded-3xl p-6" style={{ background: PCOL[weakest].t }}><Badge mono className="!bg-white" >{tipQ.id} · {phaseOf(weakest).name}</Badge><h3 className="mt-3 text-xl">{tipQ.practice}</h3><p className="mt-2 text-[15px] leading-relaxed text-slate-700">{tipQ.tip}</p><Button to="/app/asesoramiento" variant="secondary" size="sm" className="mt-5" icon={<MessagesSquare size={15} />}>Preguntar al asistente</Button></div>)
            : <p className="text-sm text-slate-600">Complete una caracterización y le mostraremos la práctica con más oportunidad de mejora.</p>}
          <div className="mt-6"><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CalendarClock size={16} className="text-brand" />Próximas acciones</h3>
            {due.length === 0 ? <p className="text-sm text-slate-600">No hay acciones con fecha próxima.</p> : <ul className="space-y-2">{due.map((d) => { const q = questionById(d.qid); return <li key={d.id}><Link to="/app/plan-mejora" className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm transition hover:border-slate-300 hover:bg-slate-50"><span className="size-2.5 rounded-full" style={{ background: PCOL[d.phase].c }} /><span className="min-w-0 flex-1 truncate font-medium">{q.practice}</span><span className="font-mono text-xs text-slate-500">{fmtDate(d.due)}</span></Link></li> })}</ul>}</div>
        </Card>
        <div className="space-y-5">
          <Card className="flex items-center gap-6 !p-6"><Ring pct={pct} label="Plan completado" /><div><h2 className="text-lg">Plan de mejora</h2><p className="mt-1 text-sm text-slate-600">{done} de {plan.length} hechas</p><Link to="/app/plan-mejora" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Abrir plan <ArrowUpRight size={14} /></Link></div></Card>
          <Card className="!p-6"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg"><Layers size={18} className="text-amber-600" />Stack</h2><Link to="/app/stack" className="text-sm font-semibold text-brand hover:underline">Gestionar</Link></div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full origin-left rounded-full bg-gradient-to-r from-amber-400 to-coral" style={{ width: `${(adopted / STACK_QS.length) * 100}%`, animation: 'grow-x 1.2s both' }} /></div>
            <p className="mt-3 text-sm text-slate-600">{adopted} de {STACK_QS.length} prácticas con herramienta adoptada{undecided > 0 && <> · <strong className="text-amber-700">{undecided} por decidir</strong></>}</p></Card>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="!p-7"><h2 className="mb-5 flex items-center gap-2 text-lg"><ActivityIcon size={18} className="text-brand" />Actividad reciente</h2>
          {(org?.activity.length ?? 0) === 0 ? <p className="text-sm text-slate-600">Aún no hay actividad. Cada acción de su equipo aparecerá aquí.</p> : <ol className="space-y-4 border-l-2 border-slate-200 pl-5">{org!.activity.slice(0, 5).map((a) => <li key={a.id} className="relative text-sm before:absolute before:-left-[27px] before:top-1.5 before:size-2.5 before:rounded-full before:bg-brand"><p className="font-medium">{a.text}</p><p className="font-mono text-[11px] text-slate-500">{ago(a.date)}</p></li>)}</ol>}</Card>
        <Card className="!p-7"><div className="mb-5 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg"><Users size={18} className="text-brand" />{role === 'colaborador' ? 'Mi equipo' : 'Equipo'}</h2><Link to="/app/organizacion" className="text-sm font-semibold text-brand hover:underline">Ver todo</Link></div>
          <ul className="space-y-3">{(org?.members ?? []).slice(0, 4).map((m) => <li key={m.id} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full text-xs font-bold text-white" style={{ background: PCOL[m.phases[0]].c }}>{m.name.slice(0, 2).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{m.name}</p><div className="mt-1 flex gap-1">{m.phases.map((p) => <i key={p} className="h-1.5 w-4 rounded-full" style={{ background: PCOL[p].c }} />)}</div></div><Badge tone={m.status === 'activo' ? 'green' : 'amber'}>{m.status}</Badge></li>)}</ul></Card>
      </div>
      {me.chats.length > 0 && <div className="sr-only">{me.chats.length} conversaciones</div>}
    </>
  )
}

/* ───────────── Caracterización (inicio) ───────────── */
export function Characterization() {
  usePageMeta('Caracterización', 'Elija las fases a evaluar y responda el instrumento de caracterización.', true)
  const { org, draft, updateDraft, phases, role, user } = useStore()
  const { navigate } = useRouter()
  const { confirm, toast } = useUI()
  const sel = draft.phases.filter((p) => phases.includes(p))
  const answeredIn = (p: PhaseId) => phaseOf(p).questions.filter((x) => draft.answers[x.id] !== undefined).length
  const total = Object.keys(draft.answers).length
  const toggle = (p: PhaseId) => updateDraft((d) => ({ ...d, phases: d.phases.includes(p) ? d.phases.filter((x) => x !== p) : phases.filter((x) => x === p || d.phases.includes(x)) }))
  const fresh = async () => {
    if (total > 0 && !(await confirm({ title: '¿Empezar desde cero?', message: 'Se borrarán las respuestas guardadas de su borrador actual. Las caracterizaciones ya enviadas no se modifican.', confirmLabel: 'Borrar y empezar', danger: true }))) return
    updateDraft((d) => ({ ...d, answers: {}, stack: {} })); toast('info', 'Borrador reiniciado', 'Puede comenzar una nueva caracterización.')
  }
  const fromLast = () => {
    const l = latestAnswers(org?.assessments ?? [])
    updateDraft((d) => ({ ...d, answers: Object.fromEntries(Object.entries(l.answers).filter(([k]) => phases.includes(k.slice(0, 3) as PhaseId))), stack: { ...l.stack } })); toast('info', 'Respuestas precargadas', 'Se copiaron las de su última caracterización. Ajuste lo que haya cambiado.')
  }
  if (!org) return <><PageHeader title="Caracterización" /><Empty icon={<Building2 size={28} />} title="Primero registre su organización" text="La caracterización se guarda dentro de una organización." action={<Button to="/app/organizacion">Crear organización</Button>} /></>
  return (
    <>
      <PageHeader eyebrow={role === 'colaborador' ? 'Mis fases habilitadas' : 'Instrumento'} title={role === 'colaborador' ? 'Mi caracterización' : 'Caracterización'} text={role === 'colaborador' ? `${user!.name.split(' ')[0]}, solo ve las fases que su administrador le habilitó. Todo se guarda automáticamente.` : 'Elija las fases que desea evaluar. Puede hacerlo por partes: todo se guarda automáticamente.'} actions={<>{(org.assessments.length > 0) && <Tip text="Copia las respuestas de su última caracterización"><Button variant="secondary" onClick={fromLast} icon={<Copy size={16} />}>Partir de la última</Button></Tip>}{total > 0 && <Button variant="ghost" onClick={fresh} icon={<RotateCcw size={16} />}>Desde cero</Button>}</>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PHASES.filter((p) => phases.includes(p.id)).map((p, i) => { const on = sel.includes(p.id); const n = answeredIn(p.id); const c = PCOL[p.id]; return (
          <button key={p.id} onClick={() => toggle(p.id)} role="checkbox" aria-checked={on} style={{ animationDelay: `${i * 50}ms`, background: on ? c.t : '#fff', borderColor: on ? c.c : '#cbd5e1' }}
            className={cn('anim-up group relative overflow-hidden rounded-[1.75rem] border-2 p-6 text-left transition duration-300 ease-out-expo hover:-translate-y-1.5', on ? 'shadow-lift' : 'opacity-75 hover:opacity-100')}>
            <span aria-hidden="true" className="absolute -right-8 -top-8 size-28 rounded-full opacity-20 transition duration-500 group-hover:scale-150" style={{ background: c.c }} />
            <div className="relative flex items-center justify-between"><span className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold" style={{ background: c.c, color: '#fff' }}>{p.id}</span><span className={cn('grid size-7 place-items-center rounded-full border-2 transition', on ? 'text-white' : 'border-slate-300')} style={on ? { background: c.c, borderColor: c.c } : undefined}>{on && <CheckCircle2 size={15} />}</span></div>
            <h2 className="relative mt-5 text-xl">{p.name}</h2><p className="relative mt-1.5 min-h-10 text-[13px] leading-snug text-slate-600">{p.blurb}</p>
            <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${(n / p.max) * 100}%`, background: c.c }} /></div><p className="relative mt-2 font-mono text-[11px] text-slate-600">{n}/{p.max} respondidas</p>
          </button>) })}
      </div>
      <div className="anim-up edge mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-white p-6">
        <p className="text-sm text-slate-600"><strong className="font-semibold text-ink">{sel.length} fases</strong> seleccionadas · {sel.reduce((a, p) => a + phaseOf(p).max, 0)} preguntas · {total > 0 ? `${total} respondidas` : 'sin empezar'}</p>
        <Button size="lg" disabled={sel.length === 0} onClick={() => navigate('/app/caracterizacion/evaluar')} iconRight={<ArrowRight size={17} />}>{total > 0 ? 'Continuar caracterización' : 'Comenzar caracterización'}</Button>
      </div>
    </>
  )
}

/* ───────────── Instrumento por pasos ───────────── */
function GroupCard({ pr, i, onFocusQ }: { pr: Practice; i: number; onFocusQ: (q: Question) => void }) {
  const { draft, updateDraft } = useStore()
  const c = PCOL[pr.phase]
  const done = pr.qids.filter((id) => draft.answers[id] !== undefined).length
  const setV = (q: Question, n: number) => { updateDraft((d) => ({ ...d, answers: { ...d.answers, [q.id]: n }, touched: new Date().toISOString() })); onFocusQ(q) }
  return (
    <section aria-labelledby={`g-${pr.id}`} className="edge anim-up relative overflow-hidden rounded-[1.75rem] bg-white" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2" style={{ background: c.c }} />
      <header className="flex items-start justify-between gap-4 px-7 pb-2 pt-8">
        <div className="min-w-0"><p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: c.d }}>Categoría {i + 1}</p><h2 id={`g-${pr.id}`} className="mt-1 flex items-center gap-2 text-xl">{pr.name}<Help text={pr.tip} /></h2></div>
        <span className={cn('shrink-0 rounded-full px-3 py-1 font-mono text-xs font-bold', done === pr.qids.length ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900')}>{done}/{pr.qids.length}</span>
      </header>
      <ul className="divide-y-2 divide-slate-100 px-4 pb-3">
        {pr.qids.map((id) => {
          const qu = questionById(id), v = draft.answers[id]
          const opts = qu.type === 'yn' ? [{ v: 1, label: 'Sí' }, { v: 0, label: 'No' }] : SCALE
          return (
            <li key={id} className="px-3 py-5">
              <fieldset onFocus={() => onFocusQ(qu)}>
                <legend className="flex items-start gap-3 text-[15px] font-medium leading-snug"><span className="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white" style={{ background: c.c }}>{id}</span><span>{qu.text}</span></legend>
                <div role="radiogroup" className={cn('mt-4 grid gap-2', qu.type === 'yn' ? 'max-w-xs grid-cols-2' : 'max-w-xl grid-cols-5')}>
                  {opts.map((o) => { const on = v === o.v; return (
                    <label key={o.v} className={cn('relative cursor-pointer rounded-2xl border-2 px-2 py-2.5 text-center transition duration-200 focus-within:ring-4', on ? 'scale-[1.04] text-white shadow-lg' : 'border-slate-300 bg-slate-100 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-200/70')} style={on ? { background: c.c, borderColor: c.c, ['--tw-ring-color' as string]: c.c + '44' } : { ['--tw-ring-color' as string]: c.c + '44' }}>
                      <input type="radio" name={id} value={o.v} checked={on} onChange={() => setV(qu, o.v)} className="sr-only" />
                      <span className={cn('block font-mono text-base font-semibold', qu.type === 'yn' && 'hidden')}>{o.v}</span>
                      <span className={cn('block text-[12px] font-semibold', qu.type !== 'yn' && 'hidden sm:block')}>{o.label}</span>
                    </label>) })}
                </div>
                {qu.type === 'scale' && <p className="mt-1.5 text-[11px] text-slate-500">1 = mínimo · 5 = máximo</p>}
              </fieldset>
            </li>)
        })}
      </ul>
      {pr.stack && (<div className="border-t-2 border-slate-100 bg-alabaster/70 px-7 py-5"><label className="mb-1.5 block text-[13px] font-medium text-slate-700" htmlFor={`s-${pr.id}`}>Herramienta que usan en esta categoría <span className="font-normal text-slate-500">(opcional)</span></label>
        <input id={`s-${pr.id}`} value={draft.stack[pr.id] ?? ''} onChange={(e) => updateDraft((d) => ({ ...d, stack: { ...d.stack, [pr.id]: e.target.value } }))} placeholder={`Ej.: ${pr.stack}`} className="field h-11 w-full rounded-2xl px-4 text-sm placeholder:text-slate-400" />
        <p className="mt-1.5 text-xs text-slate-600">Si lo deja vacío, quedará “sin herramienta definida” y podrá decidirla luego en Stack tecnológico.</p></div>)}
    </section>
  )
}

export function Wizard() {
  usePageMeta('Caracterización en curso', 'Responda las preguntas del instrumento por fase.', true)
  const { org, draft, updateOrg, updateDraft, phases: mine, user, logActivity } = useStore()
  const { navigate } = useRouter()
  const { toast, confirm } = useUI()
  const phases = draft.phases.filter((p) => mine.includes(p))
  const prog = (p: PhaseId) => phaseOf(p).questions.filter((x) => draft.answers[x.id] !== undefined).length
  const [step, setStep] = useState(() => { const i = phases.findIndex((p) => prog(p) < phaseOf(p).max); return Math.max(0, i) })
  const [calc, setCalc] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const [focusQ, setFocusQ] = useState<Question | undefined>()
  useEffect(() => { if (!draft.touched) return; setSaved(true); const t = setTimeout(() => setSaved(false), 1800); return () => clearTimeout(t) }, [draft.touched])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setFocusQ(undefined) }, [step])

  if (!org || phases.length === 0) return <Empty icon={<ClipboardCheck size={28} />} title="No hay fases para evaluar" text="Seleccione al menos una fase en la página de caracterización." action={<Button to="/app/caracterizacion">Volver</Button>} />
  const summary = step >= phases.length
  const ph = !summary ? phaseOf(phases[step]) : null
  const pending = phases.flatMap((p) => phaseOf(p).questions.filter((x) => draft.answers[x.id] === undefined))
  const total = phases.reduce((a, p) => a + phaseOf(p).max, 0)
  const pct = Math.round(((total - pending.length) / total) * 100)
  const agentPhase = ph?.id ?? phases[phases.length - 1]

  const send = async () => {
    if (pending.length) { toast('error', 'Faltan respuestas', 'Debe responder todas las preguntas obligatorias antes de calcular la caracterización.'); return }
    if (!(await confirm({ title: '¿Enviar y calcular?', message: 'Se calculará el nivel de adopción de cada fase con sus respuestas. Podrá repetir la caracterización cuando quiera para medir su progreso.', confirmLabel: 'Calcular ahora' }))) return
    setCalc(0); [1, 2, 3].forEach((n) => setTimeout(() => setCalc(n), n * 800))
    setTimeout(() => {
      const as: Assessment = { id: uid(), date: new Date().toISOString(), by: user!.name, phases, answers: { ...draft.answers }, stack: { ...draft.stack }, scores: computeScores(draft.answers, phases) }
      updateOrg((o) => {
        const have = new Set(o.plan.map((p) => p.qid))
        const add: PlanItem[] = ALL_PRACTICES.filter((x) => phases.includes(x.phase) && practiceScore(x, as.answers).level === 'Básico' && !have.has(x.id)).slice(0, 12).map((x) => ({ id: uid(), qid: x.id, phase: x.phase, status: 'pendiente', owner: '', due: '', tool: as.stack[x.id] ?? '' }))
        const stack = { ...o.stack }
        Object.entries(as.stack).forEach(([k, t]) => { if (t.trim() && !stack[k]?.adopted) stack[k] = { proposals: stack[k]?.proposals ?? [], adopted: { tool: t.trim(), by: user!.name, how: 'caracterización', date: as.date } } })
        return { ...o, assessments: [...o.assessments, as], plan: [...o.plan, ...add], stack }
      })
      updateDraft((d) => ({ ...d, answers: {}, stack: {}, touched: '' })); logActivity(`${user!.name} envió una caracterización (${phases.length} fases)`, 'diag')
      setCalc(null); toast('success', 'La caracterización inicial se realizó correctamente', 'El estado inicial de adopción ha sido calculado.'); navigate('/app/diagnostico')
    }, 3200)
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/app/caracterizacion" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand"><ArrowLeft size={16} />Salir y guardar</Link>
        <span className={cn('flex items-center gap-2 font-mono text-xs transition', saved ? 'text-emerald-700' : 'text-slate-500')} aria-live="polite"><Save size={14} />{saved ? 'Guardado' : 'Guardado automático activo'}</span>
      </div>

      <section aria-label="Progreso general" className="relative mb-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1e1b4b] via-[#4c1d95] to-[#9a3412] p-6 text-white shadow-[0_30px_60px_-24px_rgba(76,29,149,.6)] sm:p-8">
        <div aria-hidden="true" className="anim-aurora absolute -right-10 -top-16 size-64 rounded-full bg-coral/40 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-5"><div className="relative grid size-24 place-items-center"><svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="9" /><circle cx="50" cy="50" r="42" fill="none" stroke="#fdba74" strokeWidth="9" strokeLinecap="round" strokeDasharray={264} strokeDashoffset={264 * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.16,1,.3,1)' }} /></svg><span className="font-mono text-2xl font-bold tabular-nums">{pct}%</span></div>
            <div><p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orange-300">Progreso general</p><p className="mt-1 text-xl font-semibold">{total - pending.length} de {total} respondidas</p><p className="text-sm text-violet-200">{pending.length === 0 ? '¡Todo listo para enviar!' : `Quedan ${pending.length} por responder`}</p></div></div>
          <button onClick={() => setStep(phases.length)} aria-current={summary ? 'step' : undefined} className={cn('flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5', summary ? 'border-white bg-white text-ink' : 'border-white/40 hover:bg-white/10')}><ClipboardCheck size={16} />Resumen{pending.length > 0 && <span className="rounded-full bg-coral px-2 font-mono text-[11px]">{pending.length}</span>}</button>
        </div>
        <nav aria-label="Fases" className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {phases.map((p, i) => { const n = prog(p), mx = phaseOf(p).max, on = i === step, c = PCOL[p]; return (
            <button key={p} onClick={() => setStep(i)} aria-current={on ? 'step' : undefined} className={cn('group rounded-2xl border-2 p-3.5 text-left transition duration-300 hover:-translate-y-1', on ? 'border-white bg-white text-ink shadow-xl' : 'border-white/15 bg-white/10 hover:bg-white/15')}>
              <div className="flex items-center justify-between"><span className="font-mono text-[11px] font-bold" style={{ color: on ? c.d : '#fed7aa' }}>{p}</span>{n === mx ? <CheckCircle2 size={16} className={on ? 'text-emerald-600' : 'text-emerald-300'} /> : <span className="font-mono text-[11px] opacity-70">{n}/{mx}</span>}</div>
              <p className="mt-1 truncate text-sm font-semibold">{phaseOf(p).name}</p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full" style={{ background: on ? '#e2e8f0' : 'rgba(255,255,255,.2)' }}><div className="h-full rounded-full transition-all duration-700" style={{ width: `${(n / mx) * 100}%`, background: on ? c.c : '#fdba74' }} /></div>
            </button>) })}
        </nav>
      </section>

      {ph ? (
        <div key={ph.id}>
          <div className="anim-up mb-8 flex flex-wrap items-center gap-4"><span className="grid size-14 place-items-center rounded-2xl font-mono text-sm font-bold text-white" style={{ background: PCOL[ph.id].c }}>{ph.id}</span><div className="min-w-0 flex-1"><p className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: PCOL[ph.id].d }}>Fase {step + 1} de {phases.length} · {ph.max} preguntas</p><h1 className="text-3xl">{ph.name}</h1><p className="mt-1 text-slate-600">{ph.blurb}</p></div></div>
          <p className="edge anim-up mb-6 rounded-2xl bg-white px-5 py-3 text-xs leading-relaxed text-slate-600"><strong className="text-ink">Cómo se puntúa:</strong> “Sí” y las respuestas 4 o 5 suman 1 punto. Niveles de esta fase — {phaseRanges(ph.id)}.</p>
          <div className="space-y-5">{ph.practices.map((pr, i) => <GroupCard key={pr.id} pr={pr} i={i} onFocusQ={setFocusQ} />)}</div>
          <div className="mt-10 flex justify-between gap-3">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)} icon={<ArrowLeft size={16} />}>Anterior</Button>
            <Button onClick={() => { if (prog(ph.id) < ph.max) toast('info', 'Quedan preguntas por responder', 'Sus respuestas están guardadas. Puede volver cuando quiera; las pendientes aparecen en el resumen.'); setStep(step + 1) }} iconRight={<ArrowRight size={16} />}>{step === phases.length - 1 ? 'Ir al resumen' : 'Siguiente fase'}</Button>
          </div>
        </div>
      ) : (
        <div className="anim-up">
          <h1 className="text-3xl">Resumen antes de enviar</h1><p className="mt-2 text-slate-600">Revise la completitud. Las preguntas pendientes deben responderse para calcular el diagnóstico.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">{phases.map((p) => { const n = prog(p), mx = phaseOf(p).max, c = PCOL[p]; return (
            <button key={p} onClick={() => setStep(phases.indexOf(p))} className="edge flex items-center justify-between rounded-[1.5rem] bg-white p-5 text-left transition hover:-translate-y-1" style={{ borderLeft: `6px solid ${c.c}` }}><div><p className="font-semibold">{phaseOf(p).name}</p><p className="font-mono text-xs text-slate-600">{n}/{mx} respondidas</p></div>{n === mx ? <Badge tone="green"><CheckCircle2 size={13} />Completa</Badge> : <Badge tone="amber">Faltan {mx - n}</Badge>}</button>) })}</div>
          {pending.length > 0 && <div className="mt-6 rounded-[1.75rem] border-2 border-amber-300 bg-amber-50 p-6"><p className="flex items-center gap-2 font-semibold text-amber-900"><TriangleAlert size={18} />Preguntas pendientes ({pending.length})</p>
            <div className="mt-4 flex flex-wrap gap-2">{phases.flatMap((p) => phaseOf(p).practices.map((pr) => ({ pr, k: pr.qids.filter((id) => draft.answers[id] === undefined).length })).filter((x) => x.k > 0)).map(({ pr, k }) => <button key={pr.id} onClick={() => setStep(phases.indexOf(pr.phase))} className="rounded-full border-2 border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold transition hover:bg-amber-100"><span className="mr-1.5 font-mono" style={{ color: PCOL[pr.phase].d }}>{pr.phase}</span>{pr.name} · {k}</button>)}</div></div>}
          <div className="mt-10 flex justify-between gap-3"><Button variant="secondary" onClick={() => setStep(phases.length - 1)} icon={<ArrowLeft size={16} />}>Volver</Button><Button size="lg" onClick={send} icon={<Target size={18} />}>Enviar y calcular diagnóstico</Button></div>
        </div>
      )}
      <FloatingAgent phase={agentPhase} question={focusQ ?? ph?.questions.find((x) => draft.answers[x.id] === undefined)} />

      <Overlay open={calc !== null} onClose={() => {}} dismissible={false} label="Calculando caracterización" width="max-w-md">
        <div className="p-10 text-center"><Loader2 className="mx-auto animate-spin text-brand" size={40} /><h2 className="mt-6 text-xl">Calculando su diagnóstico</h2>
          <ul className="mt-8 space-y-3 text-left text-sm" aria-live="polite">{['Validando completitud', 'Convirtiendo respuestas en puntajes', 'Clasificando cada fase'].map((t, i) => { const d = (calc ?? 0) > i; return <li key={t} className={cn('flex items-center gap-3 rounded-2xl px-4 py-3 transition duration-500', d ? 'bg-emerald-50 text-emerald-800' : (calc ?? 0) === i ? 'bg-brand-soft text-brand-deep' : 'text-slate-500')}>{d ? <CheckCircle2 size={17} /> : (calc ?? 0) === i ? <Loader2 size={17} className="animate-spin" /> : <span className="size-[17px] rounded-full border-2 border-slate-300" />}{t}</li> })}</ul></div>
      </Overlay>
    </>
  )
}

/* ───────────── Diagnóstico ───────────── */
export function Diagnosis() {
  usePageMeta('Diagnóstico', 'Nivel de adopción de prácticas DevOps por fase, avance, pendientes y brechas.', true)
  const { org, phases, updateOrg } = useStore()
  const { search } = useRouter()
  const { toast } = useUI()
  const id = new URLSearchParams(search).get('id')
  const [sel, setSel] = useState<string[]>([])
  const [filter, setFilter] = useState<PhaseId | 'all'>('all')
  const list = org?.assessments ?? []
  const picked = id ? list.find((a) => a.id === id) : undefined
  const st = useMemo(() => (picked ? { scores: picked.scores, prev: {}, dates: {}, evaluated: picked.phases.filter((p) => phases.includes(p)) } : phaseState(list, phases)), [picked, list, phases])
  const ev = st.evaluated
  const { answers } = useMemo(() => latestAnswers(picked ? [picked] : list), [picked, list])
  const gaps = useMemo(() => ALL_PRACTICES.filter((x) => ev.includes(x.phase) && x.qids.some((id) => answers[id] !== undefined) && practiceScore(x, answers).level === 'Básico' && (filter === 'all' || x.phase === filter)), [ev, answers, filter])
  const agentPhase = filter !== 'all' ? filter : ev.length ? [...ev].sort((a, b) => st.scores[a]!.pct - st.scores[b]!.pct)[0] : phases[0]
  if (!org || ev.length === 0) return <><PageHeader title="Diagnóstico" /><Empty icon={<Target size={28} />} title="Todavía no hay resultados" text="Complete la caracterización y aquí verá su nivel por fase, su avance y lo que falta." action={<Button to="/app/caracterizacion">Comenzar caracterización</Button>} /></>
  const inPlan = new Set(org.plan.map((p) => p.qid))
  const add = () => {
    const items: PlanItem[] = sel.filter((x) => !inPlan.has(x)).map((x) => ({ id: uid(), qid: x, phase: x.slice(0, 3) as PhaseId, status: 'pendiente', owner: '', due: '', tool: '' }))
    updateOrg((o) => ({ ...o, plan: [...o.plan, ...items] })); setSel([]); toast('success', 'Prácticas agregadas al plan', `${items.length} acción(es) nuevas en su plan de mejora.`)
  }
  const csv = () => {
    const rows = ['fase,porcentaje,clasificacion', ...ev.map((p) => `${phaseOf(p).name},${st.scores[p]!.pct},${st.scores[p]!.level}`)]
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })); const l = document.createElement('a'); l.href = url; l.download = 'diagnostico-ema-devops.csv'; l.click(); URL.revokeObjectURL(url)
    toast('success', 'Diagnóstico exportado', 'Se descargó el archivo CSV.')
  }
  const prs = ALL_PRACTICES.filter((x) => ev.includes(x.phase) && x.qids.some((id) => answers[id] !== undefined)).map((x) => practiceScore(x, answers).level)
  const dist = (['Básico', 'Intermedio', 'Avanzado'] as const).map((l, i) => ({ label: l, value: prs.filter((x) => x === l).length, color: ['#f97316', '#2563eb', '#7c3aed'][i] }))
  const scaleTotal = prs.length
  const planIn = org.plan.filter((p) => ev.includes(p.phase))
  const meta = ev.filter((p) => st.scores[p]!.level === 'Avanzado').length
  const lastDate = picked?.date ?? list.filter((a) => a.phases.some((p) => ev.includes(p))).slice(-1)[0]?.date
  return (
    <>
      <PageHeader eyebrow={picked ? `Caracterización del ${fmtDate(picked.date)}` : `Estado vigente · actualizado ${lastDate ? fmtDate(lastDate) : ''}`} title="Su diagnóstico" text="Cada fase se clasifica por separado. Los gráficos muestran lo que ya avanzó y lo que falta para la meta." actions={<><Button variant="secondary" onClick={csv} icon={<Download size={16} />}>Exportar CSV</Button><Button to="/app/asesoramiento" icon={<MessagesSquare size={16} />}>Consultar al asistente</Button></>} />
      <div className="grid gap-4 sm:grid-cols-3">{[['Fases evaluadas', ev.length, ev.length, PCOL.COD], ['En nivel Avanzado', meta, ev.length, PCOL.PRU], ['Por mejorar', ev.length - meta, ev.length, PCOL.DES]].map(([l, n, of, c]) => <Card key={l as string} hover className="!p-5"><p className="text-sm text-slate-600">{l as string}</p><p className="mt-2 font-mono text-4xl font-semibold" style={{ color: (c as typeof PCOL.COD).d }}><CountUp to={n as number} /><span className="text-lg text-slate-400"> / {of as number}</span></p></Card>)}</div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <Card className="!p-7"><h2 className="text-lg">Mapa de adopción</h2><p className="mb-5 mt-1 text-sm text-slate-600">La línea naranja marca el inicio del nivel Avanzado de cada fase.{Object.keys(st.prev).length > 0 && ' La silueta gris es su medición anterior.'}</p><Radar scores={st.scores} prev={Object.keys(st.prev).length ? st.prev : undefined} /></Card>
        <Card className="!p-7"><h2 className="text-lg">Avance y pendiente hasta la meta</h2><p className="mb-5 mt-1 text-sm text-slate-600">Lo relleno es lo ya logrado; lo rayado, lo que falta para llegar a Avanzado.</p><GapBars scores={st.scores} phases={ev} /></Card>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="!p-7"><h2 className="text-lg">Evolución entre caracterizaciones</h2><p className="mb-4 mt-1 text-sm text-slate-600">Pase el cursor por una fase para resaltarla.</p><TrendChart list={list} phases={ev} /></Card>
        <div className="space-y-5">
          <Card className="!p-7"><h2 className="mb-1 text-lg">Categorías por nivel de adopción</h2><p className="mb-5 text-sm text-slate-600">En cada categoría de 3 preguntas: 3 puntos = Avanzado, 2 = Intermedio, 0–1 = Básico.</p><Donut data={dist} center={`${scaleTotal}`} sub="categorías" /></Card>
          <Card className="!p-7"><h2 className="mb-5 text-lg">Avance del plan por fase</h2><PlanBars plan={planIn} phases={ev} /></Card>
        </div>
      </div>
      <section className="mt-10" aria-labelledby="det"><h2 id="det" className="mb-5 text-2xl">Resultado por fase</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{ev.map((p, i) => { const s = st.scores[p]!, c = PCOL[p], d = st.prev[p] ? s.pct - st.prev[p]!.pct : null; return (
          <div key={p} className="anim-up edge rounded-[1.5rem] bg-white p-5" style={{ borderTop: `6px solid ${c.c}`, animationDelay: `${i * 50}ms` }}><div className="flex items-center justify-between"><p className="font-semibold" style={{ color: c.d }}>{phaseOf(p).name}</p>{d !== null && <Tip text="Cambio frente a la medición anterior"><span className={cn('flex items-center gap-0.5 font-mono text-xs font-semibold', d >= 0 ? 'text-emerald-700' : 'text-red-700')}><TrendingUp size={13} className={d < 0 ? 'rotate-180' : ''} />{d > 0 ? '+' : ''}{d}</span></Tip>}</div><p className="mt-3 font-mono text-4xl font-semibold tabular-nums">{s.pct}%</p><p className="font-mono text-xs text-slate-600">{s.score} de {s.max} puntos</p><Badge className={cn('mt-3', LEVEL_STYLE[s.level].chip)}>{s.level}</Badge><p className="mt-2 text-[11px] leading-snug text-slate-500">Avanzado desde {phaseOf(p).thr[1] + 1} puntos</p></div>) })}</div>
        <p className="mt-4 flex gap-2 text-xs text-slate-600"><Help text="Rangos de puntaje por fase definidos en el instrumento EMA-CAR-1.0." />Cada fase se clasifica con sus propios rangos de puntaje (Básico, Intermedio, Avanzado).</p></section>
      <section className="mt-12" aria-labelledby="gaps">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 id="gaps" className="text-2xl">Brechas identificadas</h2><p className="mt-1 text-sm text-slate-600">Elija las prácticas que desea fortalecer y llévelas al plan.</p></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por fase">{(['all', ...ev] as const).map((p) => <button key={p} onClick={() => setFilter(p)} aria-pressed={filter === p} className={cn('rounded-full border-2 px-3.5 py-1.5 text-[13px] font-semibold transition hover:-translate-y-0.5', filter === p ? 'border-ink bg-ink text-white' : 'border-slate-300 text-slate-700 hover:border-slate-400')} style={filter === p && p !== 'all' ? { background: PCOL[p].c, borderColor: PCOL[p].c } : undefined}>{p === 'all' ? 'Todas' : phaseOf(p).name}</button>)}</div></div>
        {gaps.length === 0 ? <Empty icon={<CheckCircle2 size={28} />} title="Sin brechas en este filtro" text="Sus respuestas indican buena adopción en estas prácticas." /> : (
          <ul className="space-y-3">{gaps.map((x, i) => { const dis = inPlan.has(x.id), c = PCOL[x.phase], ps = practiceScore(x, answers); return (
            <li key={x.id} className="anim-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}><label className={cn('flex cursor-pointer items-start gap-4 rounded-3xl border-2 bg-white p-5 transition hover:-translate-y-0.5', dis && 'cursor-default opacity-60')} style={{ borderColor: sel.includes(x.id) ? c.c : '#cbd5e1', background: sel.includes(x.id) ? c.t : undefined }}>
              <input type="checkbox" disabled={dis} checked={sel.includes(x.id) || dis} onChange={() => setSel((s) => (s.includes(x.id) ? s.filter((y) => y !== x.id) : [...s, x.id]))} className="mt-1 size-5 shrink-0" style={{ accentColor: c.c }} />
              <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white" style={{ background: c.c }}>{x.phase}</span><span className="font-semibold">{x.name}</span><span className="font-mono text-xs text-slate-500">{ps.score}/{ps.max}</span>{dis && <Badge tone="green">En el plan</Badge>}</span><span className="mt-2 block text-sm leading-relaxed text-slate-600">{x.tip}</span></span></label></li>) })}</ul>)}
        {sel.length > 0 && <div className="anim-pop edge-strong sticky bottom-6 z-30 mx-auto mt-8 flex max-w-lg items-center justify-between gap-4 rounded-full bg-white py-3 pl-7 pr-3"><span className="text-sm font-semibold">{sel.length} seleccionada(s)</span><Button onClick={add}>Agregar al plan</Button></div>}
      </section>
      <FloatingAgent phase={agentPhase} />
    </>
  )
}

/* ───────────── Historial ───────────── */
export function HistoryPage() {
  usePageMeta('Historial', 'Consulte y compare sus caracterizaciones anteriores.', true)
  const { org, phases, role } = useStore()
  const list = [...(org?.assessments ?? [])].filter((a) => a.phases.some((p) => phases.includes(p))).reverse()
  return (
    <>
      <PageHeader eyebrow="Evolución" title="Historial de caracterizaciones" text="Compare los resultados de su equipo a lo largo del tiempo." actions={<Button to="/app/caracterizacion" icon={<Play size={16} />}>Nueva caracterización</Button>} />
      {list.length === 0 ? <Empty icon={<ClipboardCheck size={28} />} title="Aún no hay caracterizaciones" text="Cuando se envíe la primera caracterización, aparecerá aquí." action={<Button to="/app/caracterizacion">Comenzar</Button>} /> : (
        <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[11px] before:top-6 before:w-0.5 before:bg-slate-300">
          {list.map((a, i) => { const older = list[i + 1]; const ps = a.phases.filter((p) => phases.includes(p)); return (
            <li key={a.id} className="anim-up relative pl-10" style={{ animationDelay: `${i * 80}ms` }}>
              <span className={cn('absolute left-0 top-7 size-6 rounded-full border-4 border-white', i === 0 ? 'bg-brand anim-pulse-ring' : 'bg-slate-400')} />
              <Card hover><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{fmtDate(a.date)}</p><p className="font-mono text-xs text-slate-600">{ps.length} fases · enviada por {a.by}{i === 0 && ' · más reciente'}</p></div><Button to={`/app/diagnostico?id=${a.id}`} variant="soft" size="sm" iconRight={<ArrowUpRight size={14} />}>Ver diagnóstico</Button></div>
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">{ps.map((p) => { const s = a.scores[p]!; const prev = older?.scores[p]; const d = prev ? s.pct - prev.pct : null; return (
                  <div key={p} className="rounded-2xl px-3 py-2.5" style={{ background: PCOL[p].t }}><div className="flex items-center justify-between font-mono text-[11px]" style={{ color: PCOL[p].d }}><span>{p}</span>{d !== null && <span className={d >= 0 ? 'text-emerald-700' : 'text-red-700'}>{d > 0 ? '+' : ''}{d}</span>}</div><p className="mt-1 font-mono text-lg font-semibold" style={{ color: PCOL[p].d }}>{s.pct}%</p></div>) })}</div></Card>
            </li>) })}
        </ol>)}
      {role === 'colaborador' && <p className="mt-6 text-xs text-slate-600">Solo ve los resultados de las fases que tiene habilitadas.</p>}
    </>
  )
}
export { Users }
