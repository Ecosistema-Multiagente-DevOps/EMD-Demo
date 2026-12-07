import { useMemo, useState } from 'react'
import { Check, Cpu, Crown, Layers, Lightbulb, Plus, ThumbsUp, Trash2, Wrench, Sparkles, Settings2, Vote } from 'lucide-react'
import { usePageMeta } from '@/routing/router'
import { ALL_QUESTIONS, PCOL, PHASES, phaseOf, type PhaseId, type Question } from '@/domain/data'
import { uid, useStore, type StackEntry } from '@/store'
import { Badge, Button, Card, CountUp, Drawer, Empty, Input, PageHeader, TextArea, Tip, cn, fmtDate, useUI } from '../components/ui'
import { Ring } from '../components/visuals'

const HOW = { 'caracterización': 'Declarada en la caracterización', votación: 'Elegida por votación', decisión: 'Decidida por el administrador' } as const

function Practice({ q, entry, admin, email, name }: { q: Question; entry: StackEntry; admin: boolean; email: string; name: string }) {
  const { updateOrg, logActivity } = useStore()
  const { toast, confirm } = useUI()
  const [tool, setTool] = useState('')
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(false)
  const c = PCOL[q.id.slice(0, 3) as PhaseId]
  const suggestions = (q.stack ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  const set = (fn: (e: StackEntry) => StackEntry) => updateOrg((o) => ({ ...o, stack: { ...o.stack, [q.id]: fn(o.stack[q.id] ?? { proposals: [] }) } }))
  const propose = () => {
    const t = tool.trim()
    if (!t) { toast('error', 'Escriba una herramienta', 'Indique el nombre de la herramienta que propone.'); return }
    if (entry.proposals.some((p) => p.tool.toLowerCase() === t.toLowerCase())) { toast('info', 'Ya fue propuesta', 'Esa herramienta ya está en la lista; puede votarla.'); return }
    set((e) => ({ ...e, proposals: [...e.proposals, { id: uid(), tool: t, by: name, note: note.trim(), votes: [email] }] }))
    logActivity(`${name} propuso ${t} para ${q.id}`, 'stack'); setTool(''); setNote(''); setOpen(false); toast('success', 'Propuesta registrada', `${t} quedó disponible para votación.`)
  }
  const vote = (pid: string) => set((e) => ({ ...e, proposals: e.proposals.map((p) => (p.id === pid ? { ...p, votes: p.votes.includes(email) ? p.votes.filter((v) => v !== email) : [...p.votes, email] } : p)) }))
  const adopt = async (pid: string, how: 'votación' | 'decisión') => {
    const p = entry.proposals.find((x) => x.id === pid)!
    if (!(await confirm({ title: `¿Adoptar ${p.tool}?`, message: `Será la herramienta oficial para «${q.practice}». Las demás propuestas se archivarán.`, confirmLabel: 'Adoptar' }))) return
    set((e) => ({ adopted: { tool: p.tool, by: name, how, date: new Date().toISOString() }, proposals: [] }))
    logActivity(`${p.tool} fue adoptada para ${q.id}`, 'stack'); toast('success', 'Herramienta adoptada', `${p.tool} es ahora parte del stack.`)
  }
  const remove = async (pid: string) => {
    if (!(await confirm({ title: '¿Retirar esta propuesta?', message: 'Se eliminará junto con sus votos.', confirmLabel: 'Retirar', danger: true }))) return
    set((e) => ({ ...e, proposals: e.proposals.filter((p) => p.id !== pid) })); toast('success', 'Propuesta retirada', 'Se eliminó de la lista.')
  }
  const reopen = async () => {
    if (!(await confirm({ title: '¿Reabrir la decisión?', message: `Se quitará ${entry.adopted!.tool} como herramienta adoptada para que el equipo vuelva a proponer.`, confirmLabel: 'Reabrir', danger: true }))) return
    set((e) => ({ ...e, adopted: undefined })); toast('success', 'Decisión reabierta', 'La práctica vuelve a estar sin herramienta.')
  }
  const top = [...entry.proposals].sort((a, b) => b.votes.length - a.votes.length)
  return (
    <div className="edge anim-up overflow-hidden rounded-[1.75rem] bg-white" style={{ borderLeft: `7px solid ${c.c}` }}>
      <div className="flex flex-wrap items-start justify-between gap-4 p-6">
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white" style={{ background: c.c }}>{q.id}</span><h3 className="text-lg">{q.practice}</h3></div><p className="mt-1.5 max-w-xl text-sm text-slate-600">{q.tip}</p></div>
        {entry.adopted ? <Badge tone="green"><Check size={13} />Adoptada</Badge> : entry.proposals.length ? <Badge tone="amber"><Vote size={13} />Por decidir · {entry.proposals.length}</Badge> : <Badge tone="slate">Sin herramienta definida</Badge>}
      </div>
      {entry.adopted && (
        <div className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5" style={{ background: c.t }}>
          <div className="flex items-center gap-4"><span className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: c.c }}><Wrench size={22} /></span><div><p className="text-xl font-semibold" style={{ color: c.d }}>{entry.adopted.tool}</p><p className="text-xs text-slate-600">{HOW[entry.adopted.how]} · {entry.adopted.by} · {fmtDate(entry.adopted.date)}</p></div></div>
          {admin && <Button variant="secondary" size="sm" onClick={reopen}>Cambiar herramienta</Button>}
        </div>)}
      {!entry.adopted && (
        <div className="px-6 pb-6">
          {top.length > 0 && <ul className="mb-4 space-y-2.5">{top.map((p, i) => { const voted = p.votes.includes(email); return (
            <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-slate-200 bg-alabaster px-4 py-3">
              <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-semibold">{p.tool}{i === 0 && p.votes.length > 1 && <Crown size={14} className="text-amber-500" />}</p><p className="text-xs text-slate-600">{p.by}{p.note && ` · ${p.note}`}</p></div>
              <span className="font-mono text-sm font-semibold tabular-nums">{p.votes.length} <span className="text-xs font-normal text-slate-500">voto(s)</span></span>
              <Tip text={voted ? 'Quitar mi voto' : 'Votar por esta herramienta'}><button onClick={() => vote(p.id)} aria-pressed={voted} aria-label={`Votar por ${p.tool}`} className={cn('flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5', voted ? 'border-transparent text-white' : 'border-slate-300 bg-white text-slate-700')} style={voted ? { background: c.c } : undefined}><ThumbsUp size={13} />{voted ? 'Votó' : 'Votar'}</button></Tip>
              {admin && <Tip text="Decisión unilateral del administrador"><Button size="sm" variant="soft" onClick={() => adopt(p.id, 'decisión')} icon={<Crown size={13} />}>Adoptar</Button></Tip>}
              {(admin || p.by === name) && <Tip text="Retirar propuesta"><button onClick={() => remove(p.id)} aria-label="Retirar propuesta" className="grid size-8 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={15} /></button></Tip>}
            </li>) })}</ul>}
          {admin && top.length > 1 && top[0].votes.length > top[1].votes.length && <Button size="sm" variant="secondary" className="mb-4" onClick={() => adopt(top[0].id, 'votación')} icon={<Vote size={14} />}>Cerrar votación con la más votada</Button>}
          {!open ? <Button size="sm" variant="soft" onClick={() => setOpen(true)} icon={<Plus size={15} />}>Proponer herramienta</Button> : (
            <div className="anim-pop rounded-3xl border-2 border-dashed border-slate-300 p-5">
              {suggestions.length > 0 && <div className="mb-4"><p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-violet-800"><Sparkles size={13} />Sugerencias del asistente</p><div className="flex flex-wrap gap-2">{suggestions.map((s) => <button key={s} onClick={() => setTool(s)} className="rounded-full border-2 px-3 py-1 text-xs font-semibold transition hover:-translate-y-0.5" style={{ borderColor: c.c + '66', color: c.d, background: c.t }}>{s}</button>)}</div></div>}
              <div className="grid gap-3 sm:grid-cols-2"><Input label="Herramienta" value={tool} onChange={(e) => setTool(e.target.value)} placeholder="Ej.: GitHub Actions" /><Input label="Motivo (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Por qué la propone" /></div>
              <div className="mt-4 flex justify-end gap-2"><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button size="sm" onClick={propose}>Proponer</Button></div></div>)}
        </div>)}
    </div>
  )
}

export function Stack() {
  usePageMeta('Stack tecnológico', 'Herramientas adoptadas, propuestas y votaciones de su organización.', true)
  const { org, phases, role, user, updateOrg } = useStore()
  const { toast } = useUI()
  const [fp, setFp] = useState<PhaseId | 'all'>('all')
  const [fs, setFs] = useState<'all' | 'adopted' | 'open' | 'none'>('all')
  const [ctx, setCtx] = useState(false)
  const [form, setForm] = useState(org?.ctx ?? { kind: '', lang: '', hosting: '', notes: '' })
  const qs = useMemo(() => ALL_QUESTIONS.filter((q) => q.stack && phases.includes(q.phase)), [phases])
  if (!org) return <><PageHeader title="Stack tecnológico" /><Empty icon={<Layers size={28} />} title="Primero registre su organización" text="El stack se gestiona dentro de una organización." action={<Button to="/app/organizacion">Crear organización</Button>} /></>
  const ent = (id: string): StackEntry => org.stack[id] ?? { proposals: [] }
  const status = (id: string) => (ent(id).adopted ? 'adopted' : ent(id).proposals.length ? 'open' : 'none')
  const adopted = qs.filter((q) => status(q.id) === 'adopted').length, open = qs.filter((q) => status(q.id) === 'open').length, none = qs.length - adopted - open
  const shown = qs.filter((q) => (fp === 'all' || q.phase === fp) && (fs === 'all' || status(q.id) === fs))
  const list = PHASES.filter((p) => shown.some((q) => q.phase === p.id))
  const admin = role === 'orgadmin'
  const filled = [form.kind, form.lang, form.hosting, form.notes].filter(Boolean).length
  return (
    <>
      <PageHeader eyebrow="Herramientas del equipo" title="Stack tecnológico" text="Todo lo que su equipo usa para cada práctica: lo adoptado, lo propuesto y lo que falta decidir." actions={<Button variant="secondary" onClick={() => { setForm(org.ctx); setCtx(true) }} icon={<Settings2 size={16} />}>Contexto del proceso {filled > 0 && <span className="rounded-full bg-brand px-2 font-mono text-[11px] text-white">{filled}/4</span>}</Button>} />
      <div className="grid gap-5 lg:grid-cols-[1.1fr_2fr]">
        <Card className="flex items-center gap-6 !p-7"><Ring pct={qs.length ? Math.round((adopted / qs.length) * 100) : 0} size={128} label="Cobertura del stack" /><div><h2 className="text-lg">Cobertura</h2><p className="mt-1 text-sm text-slate-600">{adopted} de {qs.length} prácticas con herramienta</p></div></Card>
        <div className="grid gap-4 sm:grid-cols-3">{[['Adoptadas', adopted, PCOL.PRU, Check], ['Por decidir', open, PCOL.LIB, Vote], ['Sin herramienta', none, PCOL.OPE, Lightbulb]].map(([l, n, c, I]) => { const Ic = I as typeof Check, col = c as typeof PCOL.PRU; return <Card key={l as string} hover className="!p-5"><span className="grid size-10 place-items-center rounded-2xl" style={{ background: col.t, color: col.c }}><Ic size={19} /></span><p className="mt-4 font-mono text-4xl font-semibold" style={{ color: col.d }}><CountUp to={n as number} /></p><p className="text-sm text-slate-600">{l as string}</p></Card> })}</div>
      </div>
      {open > 0 && <div className="anim-up mt-5 flex items-center gap-3 rounded-3xl border-2 border-amber-300 bg-amber-50 px-6 py-4 text-sm text-amber-950"><Vote size={18} />Hay {open} práctica(s) esperando decisión. {admin ? 'Puede adoptar una herramienta o cerrar la votación.' : 'Vote por la herramienta que prefiere.'}</div>}
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por fase">{(['all', ...PHASES.filter((p) => phases.includes(p.id)).map((p) => p.id)] as const).map((p) => <button key={p} onClick={() => setFp(p)} aria-pressed={fp === p} className="rounded-full border-2 px-3.5 py-1.5 text-[13px] font-semibold transition hover:-translate-y-0.5" style={fp === p ? { background: p === 'all' ? '#0f172a' : PCOL[p].c, borderColor: p === 'all' ? '#0f172a' : PCOL[p].c, color: '#fff' } : { borderColor: p === 'all' ? '#cbd5e1' : PCOL[p].c + '66', color: p === 'all' ? '#334155' : PCOL[p].d }}>{p === 'all' ? 'Todas las fases' : phaseOf(p).name}</button>)}</div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">{([['all', 'Todas'], ['adopted', 'Adoptadas'], ['open', 'Por decidir'], ['none', 'Sin herramienta']] as const).map(([k, l]) => <button key={k} onClick={() => setFs(k)} aria-pressed={fs === k} className={cn('rounded-full border-2 px-3.5 py-1.5 text-[13px] font-semibold transition', fs === k ? 'border-ink bg-ink text-white' : 'border-slate-300 text-slate-700 hover:border-slate-400')}>{l}</button>)}</div>
      <div className="mt-8 space-y-10">{list.length === 0 ? <Empty icon={<Cpu size={28} />} title="Nada para mostrar" text="Cambie los filtros para ver otras prácticas." /> : list.map((p) => (
        <section key={p.id} aria-labelledby={`h-${p.id}`}><h2 id={`h-${p.id}`} className="mb-4 flex items-center gap-3 text-xl"><span className="grid size-10 place-items-center rounded-xl font-mono text-[11px] font-bold text-white" style={{ background: PCOL[p.id].c }}>{p.id}</span>{p.name}</h2>
          <div className="space-y-4">{shown.filter((q) => q.phase === p.id).map((q) => <Practice key={q.id} q={q} entry={ent(q.id)} admin={admin} email={user!.email} name={user!.name} />)}</div></section>))}</div>
      <Drawer open={ctx} onClose={() => setCtx(false)} title="Contexto del proceso" description="Información adicional que el asistente usa para adaptar sus recomendaciones." footer={<><Button variant="secondary" onClick={() => setCtx(false)}>Cancelar</Button><Button disabled={!admin} onClick={() => { updateOrg((o) => ({ ...o, ctx: form })); setCtx(false); toast('success', 'Contexto guardado', 'El asistente lo tendrá en cuenta en sus respuestas.') }}>Guardar</Button></>}>
        <div className="space-y-5">{!admin && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Solo el administrador de la organización puede editar el contexto.</p>}
          <Input label="Tipo de proyectos" value={form.kind} disabled={!admin} onChange={(e) => setForm({ ...form, kind: e.target.value })} placeholder="Ej.: Aplicaciones web a la medida" />
          <Input label="Lenguajes y tecnologías" value={form.lang} disabled={!admin} onChange={(e) => setForm({ ...form, lang: e.target.value })} placeholder="Ej.: Python, TypeScript" />
          <Input label="Dónde se despliega" value={form.hosting} disabled={!admin} onChange={(e) => setForm({ ...form, hosting: e.target.value })} placeholder="Ej.: AWS, servidores propios" />
          <TextArea label="Notas del proceso" value={form.notes} disabled={!admin} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Tamaño del equipo, ritmo de entregas, restricciones…" /></div></Drawer>
    </>
  )
}
