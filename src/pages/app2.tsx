import { useMemo, useState } from 'react'
import { Building2, CalendarDays, Camera, Check, ClipboardList, Copy, Download, FileText, GripVertical, KeyRound, Link2, Lock, Mail, MessagesSquare, Monitor, Palette, Pencil, Plus, Search, Shield, SlidersHorizontal, Trash2, UserPlus, UserRound, BookOpenText, Eye, X, CircleCheck } from 'lucide-react'
import { usePageMeta } from '@/routing/router'
import { AGENTS, PCOL, PHASES, phaseOf, questionById, type PhaseId } from '@/domain/data'
import { useAgent, Composer, Thread } from '@/services/agent'
import { ALL_PHASES, AVATAR_COLORS, ROLE_LABEL, phaseState, uid, useStore, type Chat, type Member, type PlanItem } from '@/store'
import { Badge, Button, Card, Drawer, Empty, Help, Input, Modal, PageHeader, PasswordInput, Select, Switch, Tip, cn, fmtDate, useUI } from '../components/ui'
import { Ring } from '../components/visuals'

/* ───────────── Asesoramiento ───────────── */
export function Advisory() {
  usePageMeta('Asesoramiento', 'Conversaciones con los agentes DEV, OPS y Medición Continua.', true)
  const { me, updateMe, org, phases } = useStore()
  const eng = useAgent()
  const { toast, confirm } = useUI()
  const [active, setActive] = useState(me.chats[0]?.id ?? '')
  const [q, setQ] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const [ren, setRen] = useState<Chat | null>(null)
  const [ctx, setCtx] = useState(false)
  const [rep, setRep] = useState(false)
  const [nf, setNf] = useState({ name: '', phase: (phases[0] ?? 'PLA') as PhaseId })
  const chat = me.chats.find((c) => c.id === active) ?? me.chats[0]
  const create = () => {
    if (!nf.name.trim()) { toast('error', 'Falta el nombre', 'Póngale un nombre a la conversación para encontrarla luego.'); return }
    const id = eng.newChat(nf.phase, nf.name.trim()); setActive(id); setNewOpen(false); setNf({ name: '', phase: nf.phase }); toast('success', 'Conversación creada', `Fase ${phaseOf(nf.phase).name} con el ${AGENTS[phaseOf(nf.phase).agent].name}.`)
  }
  const list = me.chats.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
  const del = async (c: Chat) => {
    if (!(await confirm({ title: '¿Eliminar esta conversación?', message: `“${c.name}” y su historial se eliminarán de forma permanente.`, confirmLabel: 'Eliminar', danger: true }))) return
    updateMe((d) => ({ ...d, chats: d.chats.filter((x) => x.id !== c.id) })); setActive(''); toast('success', 'Conversación eliminada', 'Se eliminó correctamente.')
  }
  const st = useMemo(() => phaseState(org?.assessments ?? [], phases), [org, phases])
  const report = useMemo(() => {
    const L = ['# Reporte final de recomendaciones', '', `Organización: ${org?.name ?? '—'}`, `Fecha: ${fmtDate(new Date().toISOString())}`, '', '## Diagnóstico por fase']
    st.evaluated.forEach((p) => L.push(`- ${phaseOf(p).name}: ${st.scores[p]!.pct}% (${st.scores[p]!.level})`))
    L.push('', '## Plan de mejora'); (org?.plan ?? []).filter((p) => phases.includes(p.phase)).forEach((p) => { const x = questionById(p.qid); L.push(`- [${p.status}] ${x.id} ${x.practice}: ${x.tip}`) })
    L.push('', 'Nota: recomendaciones orientativas; no constituyen certificación.'); return L.join('\n')
  }, [org, st, phases])
  const ph = chat ? phaseOf(chat.phase) : null, col = ph ? PCOL[ph.id] : PCOL.PLA, agent = ph ? AGENTS[ph.agent] : null
  return (
    <>
      <PageHeader eyebrow="Asistentes" title="Asesoramiento" text="Aquí quedan todas sus conversaciones, también las que inicia desde el globo flotante en cada fase." actions={<><Button variant="secondary" onClick={() => setRep(true)} icon={<FileText size={16} />}>Reporte final</Button><Button onClick={() => setNewOpen(true)} icon={<Plus size={17} />}>Nueva conversación</Button></>} />
      {me.chats.length === 0 ? <Empty icon={<MessagesSquare size={28} />} title="Aún no tiene conversaciones" text="Cree una para elegir la fase en la que quiere trabajar." action={<Button onClick={() => setNewOpen(true)}>Crear conversación</Button>} /> : (
        <div className="grid gap-5 lg:grid-cols-[310px_1fr]">
          <aside aria-label="Conversaciones" className="space-y-3">
            <div className="relative"><Search size={16} className="absolute left-4 top-3.5 text-slate-500" /><input aria-label="Buscar conversaciones" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre" className="field h-11 w-full rounded-full pl-11 pr-4 text-sm" /></div>
            <ul className="no-scrollbar max-h-[60vh] space-y-2 overflow-y-auto">{list.map((c) => { const pc = PCOL[c.phase]; return (
              <li key={c.id}><button onClick={() => setActive(c.id)} aria-current={chat?.id === c.id} className="edge w-full rounded-3xl bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5" style={chat?.id === c.id ? { borderColor: pc.c, background: pc.t } : { borderLeft: `6px solid ${pc.c}` }}>
                <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold">{c.name}</span>{c.floating && <Badge tone="slate" className="!px-2 !py-0 !text-[10px]">flotante</Badge>}</div>
                <p className="mt-1 font-mono text-[11px] text-slate-600">{phaseOf(c.phase).name} · {AGENTS[phaseOf(c.phase).agent].short} · {fmtDate(c.updated)}</p></button></li>) })}{list.length === 0 && <li className="p-4 text-center text-sm text-slate-600">Sin resultados.</li>}</ul>
          </aside>
          {chat && agent && ph && (
            <section aria-label="Conversación" className="edge-strong flex h-[70vh] min-h-[520px] flex-col overflow-hidden rounded-[2rem] bg-white">
              <header className="flex items-center justify-between gap-3 px-6 py-4 text-white" style={{ background: `linear-gradient(135deg, ${col.d}, ${col.c})` }}>
                <div className="flex min-w-0 items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/20 font-mono text-xs font-semibold">{agent.short}</span>
                  <div className="min-w-0"><h2 className="truncate text-[15px] font-semibold">{chat.name}</h2><p className="text-xs text-white/85">{agent.name} · {ph.name}</p></div></div>
                <div className="flex gap-1">
                  <Tip text="Contexto de la sesión" side="bottom"><button onClick={() => setCtx(true)} aria-label="Contexto de la sesión" className="grid size-9 place-items-center rounded-full hover:bg-white/20"><BookOpenText size={17} /></button></Tip>
                  <Tip text="Renombrar" side="bottom"><button onClick={() => setRen(chat)} aria-label="Renombrar conversación" className="grid size-9 place-items-center rounded-full hover:bg-white/20"><Pencil size={16} /></button></Tip>
                  <Tip text="Eliminar" side="bottom"><button onClick={() => del(chat)} aria-label="Eliminar conversación" className="grid size-9 place-items-center rounded-full hover:bg-white/20"><Trash2 size={16} /></button></Tip></div>
              </header>
              <Thread chat={chat} stage={eng.stage[chat.id] ?? -1} />
              <Composer busy={(eng.stage[chat.id] ?? -1) >= 0} onSend={(t) => eng.send(chat, t)} placeholder="Pregunte, por ejemplo: ¿cómo empiezo?" />
            </section>)}
        </div>)}
      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Nueva conversación" description="Elija la fase y el agente apropiado la atenderá." footer={<><Button variant="secondary" onClick={() => setNewOpen(false)}>Cancelar</Button><Button onClick={create}>Crear</Button></>}>
        <div className="space-y-5 pb-3"><Input label="Nombre" value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="Ej.: Pruebas automáticas" maxLength={60} />
          <Select label="Fase" tip="Define qué agente le responde" value={nf.phase} onChange={(e) => setNf({ ...nf, phase: e.target.value as PhaseId })}>{PHASES.filter((p) => phases.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name} · Agente {p.agent}</option>)}</Select></div></Modal>
      <Modal open={!!ren} onClose={() => setRen(null)} title="Renombrar conversación" footer={<><Button variant="secondary" onClick={() => setRen(null)}>Cancelar</Button><Button onClick={() => { if (!ren?.name.trim()) return; updateMe((d) => ({ ...d, chats: d.chats.map((c) => (c.id === ren.id ? { ...c, name: ren.name.trim() } : c)) })); setRen(null); toast('success', 'Nombre actualizado', 'La conversación se renombró correctamente.') }}>Guardar</Button></>}>
        <div className="pb-3"><Input label="Nombre" value={ren?.name ?? ''} onChange={(e) => setRen(ren && { ...ren, name: e.target.value })} /></div></Modal>
      <Drawer open={ctx} onClose={() => setCtx(false)} title="Contexto de la sesión" description="Lo que el asistente recuerda de esta conversación.">
        {chat && <dl className="space-y-5 text-sm">{[['Fase', phaseOf(chat.phase).name], ['Agente', AGENTS[phaseOf(chat.phase).agent].name], ['Práctica prioritaria', eng.weakest(chat.phase).practice], ['Mensajes', String(chat.messages.length)], ['Última actividad', fmtDate(chat.updated)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b-2 border-slate-100 pb-3"><dt className="text-slate-600">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>}
        <h3 className="mb-3 mt-8 text-sm font-semibold">Registro de decisiones</h3>
        <ol className="space-y-3 border-l-2 border-slate-200 pl-5 text-[13px] text-slate-600">{['Intención clasificada: asesoría de fase', 'Agente asignado según la fase', 'Fuentes recuperadas de la base de conocimiento', 'Respuesta generada con referencias'].map((x) => <li key={x} className="relative before:absolute before:-left-[27px] before:top-1.5 before:size-2.5 before:rounded-full before:bg-brand">{x}</li>)}</ol></Drawer>
      <Modal open={rep} onClose={() => setRep(false)} title="Reporte final de recomendaciones" width="max-w-2xl" footer={<><Button variant="secondary" icon={<Copy size={16} />} onClick={() => { navigator.clipboard?.writeText(report); toast('success', 'Reporte copiado', 'Quedó en su portapapeles.') }}>Copiar</Button><Button icon={<Download size={16} />} onClick={() => { const u = URL.createObjectURL(new Blob([report], { type: 'text/markdown' })); const a = document.createElement('a'); a.href = u; a.download = 'reporte-ema-devops.md'; a.click(); URL.revokeObjectURL(u); toast('success', 'Reporte generado', 'Se descargó el archivo.') }}>Descargar .md</Button></>}>
        <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-2xl bg-alabaster p-5 font-mono text-xs leading-relaxed text-slate-700">{report}</pre></Modal>
    </>
  )
}

/* ───────────── Plan de mejora ───────────── */
const COLS: PlanItem['status'][] = ['pendiente', 'en curso', 'hecha']
export function Plan() {
  usePageMeta('Plan de mejora', 'Organice y haga seguimiento a las acciones de mejora.', true)
  const { org, updateOrg, phases, role, logActivity } = useStore()
  const { toast, confirm } = useUI()
  const [edit, setEdit] = useState<PlanItem | null>(null)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<string | null>(null)
  const plan = (org?.plan ?? []).filter((p) => phases.includes(p.phase))
  const done = plan.filter((p) => p.status === 'hecha').length
  const pct = plan.length ? Math.round((done / plan.length) * 100) : 0
  const move = (id: string, s: PlanItem['status']) => { updateOrg((o) => ({ ...o, plan: o.plan.map((p) => (p.id === id ? { ...p, status: s } : p)) })); if (s === 'hecha') { toast('success', '¡Acción completada!', 'Su avance se actualizó.'); logActivity(`Se completó la acción ${plan.find((p) => p.id === id)?.qid}`, 'plan') } }
  const save = () => { if (!edit) return; updateOrg((o) => ({ ...o, plan: o.plan.map((p) => (p.id === edit.id ? edit : p)) })); setEdit(null); toast('success', 'Acción actualizada', 'Los cambios se guardaron correctamente.') }
  const remove = async () => {
    if (!edit) return
    if (!(await confirm({ title: '¿Quitar esta acción del plan?', message: 'La práctica seguirá apareciendo como brecha en su diagnóstico.', confirmLabel: 'Quitar', danger: true }))) return
    updateOrg((o) => ({ ...o, plan: o.plan.filter((p) => p.id !== edit.id) })); setEdit(null); toast('success', 'Acción eliminada', 'Se quitó del plan de mejora.')
  }
  return (
    <>
      <PageHeader eyebrow="Seguimiento" title="Plan de mejora" text="Arrastre las tarjetas entre columnas o ábralas para asignar responsables y fechas." actions={<Button to="/app/diagnostico" variant="secondary" icon={<Plus size={16} />}>Agregar desde diagnóstico</Button>} />
      {plan.length === 0 ? <Empty icon={<ClipboardList size={28} />} title="Su plan está vacío" text="Elija prácticas con oportunidad de mejora en su diagnóstico." action={<Button to="/app/diagnostico">Ver diagnóstico</Button>} /> : (
        <>
          <Card className="mb-6 flex flex-wrap items-center gap-8 !p-7"><Ring pct={pct} label="Plan completado" /><div className="min-w-48 flex-1"><h2 className="text-lg">{done} de {plan.length} acciones completadas</h2><div className="mt-4 grid grid-cols-3 gap-3">{COLS.map((c, i) => <div key={c} className="rounded-2xl px-4 py-3" style={{ background: ['#f1f5f9', '#eff6ff', '#f0fdf4'][i] }}><p className="font-mono text-2xl font-semibold" style={{ color: ['#475569', '#1d4ed8', '#15803d'][i] }}>{plan.filter((p) => p.status === c).length}</p><p className="text-xs capitalize text-slate-600">{c}</p></div>)}</div></div></Card>
          <div className="grid gap-4 lg:grid-cols-3">{COLS.map((c, ci) => (
            <section key={c} aria-label={c} onDragOver={(e) => { e.preventDefault(); setOver(c) }} onDragLeave={() => setOver(null)} onDrop={() => { if (drag) move(drag, c); setDrag(null); setOver(null) }} className={cn('min-h-48 rounded-[1.75rem] border-2 border-dashed p-3 transition', over === c ? 'border-brand bg-brand-soft/60' : 'border-slate-300 bg-slate-100/70')}>
              <h2 className="flex items-center gap-2 px-3 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600"><i className="size-2.5 rounded-full" style={{ background: ['#94a3b8', '#2563eb', '#16a34a'][ci] }} />{c} · {plan.filter((p) => p.status === c).length}</h2>
              <ul className="space-y-3">{plan.filter((p) => p.status === c).map((p) => { const x = questionById(p.qid), pc = PCOL[p.phase]; return (
                <li key={p.id} draggable onDragStart={() => setDrag(p.id)} onDragEnd={() => { setDrag(null); setOver(null) }} className={cn('anim-up edge cursor-grab rounded-3xl bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lift active:cursor-grabbing', drag === p.id && 'opacity-40')} style={{ borderLeft: `6px solid ${pc.c}` }}>
                  <div className="flex items-start gap-2"><GripVertical size={16} className="mt-0.5 shrink-0 text-slate-400" /><div className="min-w-0 flex-1"><span className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold" style={{ background: pc.t, color: pc.d }}>{x.id}</span><p className="mt-2 text-sm font-semibold">{x.practice}</p><p className="mt-1 line-clamp-2 text-[13px] text-slate-600">{x.tip}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-xs text-slate-600">{p.owner || 'Sin responsable'}{p.due && <><CalendarDays size={12} className="ml-1" />{fmtDate(p.due)}</>}</span>
                      <span className="flex gap-1">{c !== 'pendiente' && <Tip text="Mover a la columna anterior"><button aria-label="Mover atrás" onClick={() => move(p.id, COLS[COLS.indexOf(c) - 1])} className="rounded-full border-2 border-slate-200 px-2 py-0.5 text-xs hover:bg-slate-50">←</button></Tip>}{c !== 'hecha' && <Tip text="Mover a la columna siguiente"><button aria-label="Mover adelante" onClick={() => move(p.id, COLS[COLS.indexOf(c) + 1])} className="rounded-full border-2 border-slate-200 px-2 py-0.5 text-xs hover:bg-slate-50">→</button></Tip>}<Tip text="Editar detalle"><button aria-label="Editar acción" onClick={() => setEdit(p)} className="rounded-full border-2 border-slate-200 p-1 hover:bg-slate-50"><Pencil size={12} /></button></Tip></span></div></div></div></li>) })}</ul>
            </section>))}</div>
        </>)}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title="Detalle de la acción" description={edit ? `${questionById(edit.qid).id} · ${questionById(edit.qid).practice}` : ''} footer={<>{role === 'orgadmin' && <Button variant="ghost" className="mr-auto !text-red-700" icon={<Trash2 size={16} />} onClick={remove}>Quitar</Button>}<Button variant="secondary" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        {edit && <div className="space-y-5"><p className="rounded-2xl p-4 text-sm leading-relaxed" style={{ background: PCOL[edit.phase].t, color: PCOL[edit.phase].d }}>{questionById(edit.qid).tip}</p>
          <Select label="Estado" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as PlanItem['status'] })}>{COLS.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</Select>
          <Input label="Responsable" value={edit.owner} onChange={(e) => setEdit({ ...edit, owner: e.target.value })} placeholder="Nombre de la persona" disabled={role === 'colaborador'} hint={role === 'colaborador' ? 'Solo el administrador asigna responsables.' : undefined} />
          <Input label="Fecha objetivo" type="date" value={edit.due} onChange={(e) => setEdit({ ...edit, due: e.target.value })} /></div>}</Drawer>
    </>
  )
}

/* ───────────── Organización / Mi equipo ───────────── */
const CAPS: Record<string, [string, boolean][]> = {
  orgadmin: [['Crear y editar la organización', true], ['Invitar y quitar integrantes', true], ['Habilitar fases por persona', true], ['Decidir herramientas del stack', true], ['Ver el diagnóstico completo', true], ['Administrar documentos del RAG', false]],
  colaborador: [['Responder las fases habilitadas', true], ['Consultar al asistente de su fase', true], ['Proponer y votar herramientas', true], ['Actualizar acciones del plan', true], ['Invitar o quitar integrantes', false], ['Administrar documentos del RAG', false]],
}
export function Organization() {
  usePageMeta('Organización', 'Datos de su organización e integrantes del equipo.', true)
  const { org, updateOrg, user, role, createOrg, logActivity, phases } = useStore()
  const { toast, confirm } = useUI()
  const [form, setForm] = useState({ name: '', sector: '', size: '1 a 5 personas' })
  const [err, setErr] = useState('')
  const [editOrg, setEditOrg] = useState(false)
  const [m, setM] = useState<(Partial<Member> & { isNew?: boolean }) | null>(null)
  const sizes = ['1 a 5 personas', '6 a 15 personas', '16 a 25 personas']
  const create = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { setErr('Este campo es obligatorio.'); return }
    createOrg({ name: form.name.trim(), sector: form.sector.trim() || 'Desarrollo de software', size: form.size })
    toast('success', 'Organización creada', 'Ya puede invitar a su equipo y comenzar la caracterización.')
  }
  if (!org) return (
    <><PageHeader eyebrow="Primer paso" title="Cree su organización" text="Agrupa a su equipo, su caracterización, su stack y su plan de mejora." />
      <Card className="mx-auto max-w-xl !p-9"><form onSubmit={create} noValidate className="space-y-5"><Input label="Nombre de la organización" required value={form.name} error={err} onChange={(e) => setForm({ ...form, name: e.target.value })} /><Input label="Sector o actividad" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="Ej.: Desarrollo de software a la medida" /><Select label="Tamaño" tip="Las EMP tienen hasta 25 personas" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>{sizes.map((s) => <option key={s}>{s}</option>)}</Select><Button type="submit" size="lg" className="w-full" icon={<Building2 size={17} />}>Crear organización</Button></form></Card></>
  )
  const admin = role === 'orgadmin'
  const saveM = () => {
    if (!m) return
    if (m.isNew && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(m.email ?? '')) { toast('error', 'Correo no válido', 'Ingrese una dirección de correo electrónico válida.'); return }
    if (m.isNew && org.members.some((x) => x.email === m.email)) { toast('error', 'Ya es integrante', 'Ese correo ya pertenece a la organización.'); return }
    if (!m.phases?.length) { toast('info', 'Habilite al menos una fase', 'Una persona sin fases habilitadas no podría trabajar.'); return }
    updateOrg((o) => ({ ...o, members: m.isNew ? [...o.members, { id: uid(), name: (m.email ?? '').split('@')[0], email: m.email!, role: (m.role ?? 'colaborador') as Member['role'], phases: m.phases!, status: 'pendiente' }] : o.members.map((x) => (x.id === m.id ? { ...x, role: m.role as Member['role'], phases: m.phases! } : x)) }))
    logActivity(m.isNew ? `Se invitó a ${m.email}` : `Se actualizaron los permisos de ${m.name}`, 'team')
    toast('success', m.isNew ? 'Invitación enviada' : 'Permisos actualizados', m.isNew ? `Se invitó a ${m.email}.` : 'Los cambios se guardaron correctamente.'); setM(null)
  }
  const rm = async (x: Member) => {
    if (!(await confirm({ title: '¿Eliminar integrante?', message: `${x.name} perderá el acceso a ${org.name}. Esta acción no se puede deshacer.`, confirmLabel: 'Eliminar', danger: true }))) return
    updateOrg((o) => ({ ...o, members: o.members.filter((y) => y.id !== x.id) })); toast('success', 'Integrante eliminado', `${x.name} ya no pertenece a la organización.`)
  }
  return (
    <>
      <PageHeader eyebrow={admin ? 'Administración del equipo' : 'Solo lectura'} title={admin ? org.name : 'Mi equipo'} text={`${org.name} · ${org.sector} · ${org.size}`} actions={admin ? <><Button variant="secondary" icon={<Pencil size={16} />} onClick={() => { setForm({ name: org.name, sector: org.sector, size: org.size }); setEditOrg(true) }}>Editar datos</Button><Button icon={<UserPlus size={17} />} onClick={() => setM({ isNew: true, role: 'colaborador', phases: ALL_PHASES, email: '' })}>Invitar</Button></> : undefined} />
      <Card className="!p-0 overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Integrantes de la organización</caption>
        <thead className="bg-alabaster font-mono text-[11px] uppercase tracking-wider text-slate-600"><tr><th scope="col" className="p-5">Persona</th><th scope="col" className="p-5">Rol</th><th scope="col" className="p-5">Fases habilitadas</th><th scope="col" className="p-5">Estado</th>{admin && <th scope="col" className="p-5"><span className="sr-only">Acciones</span></th>}</tr></thead>
        <tbody>{org.members.map((x) => (
          <tr key={x.id} className="border-t-2 border-slate-100 transition hover:bg-brand-soft/30"><td className="p-5"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full text-xs font-bold text-white" style={{ background: PCOL[x.phases[0]].c }}>{x.name.slice(0, 2).toUpperCase()}</span><div><p className="font-semibold">{x.name}{x.email === user!.email && <span className="ml-2 text-xs font-medium text-brand">(usted)</span>}</p><p className="text-xs text-slate-600">{x.email}</p></div></div></td>
            <td className="p-5"><Badge tone={x.role === 'orgadmin' ? 'brand' : 'slate'}>{ROLE_LABEL[x.role]}</Badge></td>
            <td className="p-5"><div className="flex gap-1.5">{PHASES.map((p) => { const on = x.phases.includes(p.id); return <Tip key={p.id} text={`${p.name}: ${on ? 'habilitada' : 'sin acceso'}`}><span className="grid size-7 place-items-center rounded-lg font-mono text-[9px] font-bold" style={on ? { background: PCOL[p.id].c, color: '#fff' } : { background: '#f1f5f9', color: '#94a3b8' }}>{p.id[0]}{p.id[1]}</span></Tip> })}</div></td>
            <td className="p-5"><Badge tone={x.status === 'activo' ? 'green' : 'amber'}>{x.status}</Badge></td>
            {admin && <td className="p-5"><div className="flex justify-end gap-1">
              {x.status === 'pendiente' && <Tip text="Copiar enlace de invitación"><button aria-label="Copiar enlace de invitación" onClick={() => { navigator.clipboard?.writeText(`${location.origin}/invite/${x.id}`); toast('success', 'Enlace copiado', 'Compártalo con la persona invitada.') }} className="grid size-9 place-items-center rounded-full hover:bg-slate-100"><Link2 size={16} /></button></Tip>}
              <Tip text="Editar permisos"><button aria-label={`Editar a ${x.name}`} onClick={() => setM({ ...x })} className="grid size-9 place-items-center rounded-full hover:bg-slate-100"><Pencil size={16} /></button></Tip>
              {x.email !== user!.email && <Tip text="Eliminar integrante"><button aria-label={`Eliminar a ${x.name}`} onClick={() => rm(x)} className="grid size-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></Tip>}</div></td>}</tr>))}</tbody></table></div></Card>
      {!admin && <Card className="mt-6 !p-7"><h2 className="flex items-center gap-2 text-lg"><Shield size={18} className="text-brand" />Mis permisos en {org.name}</h2><div className="mt-4 flex flex-wrap gap-2">{phases.map((p) => <span key={p} className="rounded-full px-3.5 py-1.5 text-sm font-semibold" style={{ background: PCOL[p].t, color: PCOL[p].d }}>{phaseOf(p).name}</span>)}</div><ul className="mt-5 grid gap-2 sm:grid-cols-2">{CAPS.colaborador.map(([t, ok]) => <li key={t} className={cn('flex items-center gap-3 rounded-2xl px-4 py-3 text-sm', ok ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500')}>{ok ? <Check size={16} /> : <X size={16} />}{t}</li>)}</ul></Card>}
      <Modal open={editOrg} onClose={() => setEditOrg(false)} title="Datos de la organización" footer={<><Button variant="secondary" onClick={() => setEditOrg(false)}>Cancelar</Button><Button onClick={() => { if (!form.name.trim()) { setErr('Este campo es obligatorio.'); return } updateOrg((o) => ({ ...o, ...form })); setEditOrg(false); setErr(''); toast('success', 'Organización actualizada', 'Los datos se guardaron correctamente.') }}>Guardar</Button></>}>
        <div className="space-y-5 pb-3"><Input label="Nombre" value={form.name} error={err} onChange={(e) => setForm({ ...form, name: e.target.value })} /><Input label="Sector" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} /><Select label="Tamaño" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>{sizes.map((s) => <option key={s}>{s}</option>)}</Select></div></Modal>
      <Drawer open={!!m} onClose={() => setM(null)} title={m?.isNew ? 'Invitar integrante' : 'Editar permisos'} description={m?.isNew ? 'Recibirá un enlace para unirse.' : m?.email} footer={<><Button variant="secondary" onClick={() => setM(null)}>Cancelar</Button><Button onClick={saveM} icon={m?.isNew ? <Mail size={16} /> : <Check size={16} />}>{m?.isNew ? 'Enviar invitación' : 'Guardar'}</Button></>}>
        {m && <div className="space-y-6">{m.isNew && <Input label="Correo electrónico" type="email" required value={m.email ?? ''} onChange={(e) => setM({ ...m, email: e.target.value })} />}
          <Select label="Rol" tip="Los administradores gestionan el equipo; los colaboradores solo trabajan en sus fases." value={m.role} onChange={(e) => setM({ ...m, role: e.target.value as Member['role'] })}><option value="colaborador">Colaborador</option><option value="orgadmin">Administrador de organización</option></Select>
          <fieldset><legend className="mb-3 flex items-center gap-1.5 text-[13px] font-medium text-slate-700">Fases habilitadas<Help text="Solo verá y responderá las fases que habilite aquí." /></legend>
            <div className="grid grid-cols-2 gap-2">{PHASES.map((p) => { const on = m.phases?.includes(p.id); return <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-medium transition hover:-translate-y-0.5" style={{ borderColor: on ? PCOL[p.id].c : '#cbd5e1', background: on ? PCOL[p.id].t : '#fff' }}><input type="checkbox" className="size-4" style={{ accentColor: PCOL[p.id].c }} checked={!!on} onChange={() => setM({ ...m, phases: on ? m.phases!.filter((x) => x !== p.id) : [...(m.phases ?? []), p.id] })} />{p.name}</label> })}</div></fieldset></div>}
      </Drawer>
    </>
  )
}

/* ───────────── Perfil ───────────── */
export function Profile() {
  usePageMeta('Mi perfil', 'Gestione su información personal, seguridad y preferencias.', true)
  const { user, updateUser, reset, setSession, role, org, phases, member } = useStore()
  const { toast, confirm } = useUI()
  const [tab, setTab] = useState<'perfil' | 'seguridad' | 'preferencias' | 'permisos'>('perfil')
  const [name, setName] = useState(user!.name)
  const [title, setTitle] = useState(user!.title)
  const [color, setColor] = useState(user!.color)
  const [pw, setPw] = useState({ cur: '', n: '', c: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const dirty = name !== user!.name || title !== user!.title || color !== user!.color
  const saveProfile = () => {
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9_. ]{4,40}$/.test(name)) { setErr({ name: 'Use de 4 a 40 caracteres.' }); return }
    updateUser({ name, title, color }); setErr({}); toast('success', 'Perfil actualizado', 'Sus cambios se guardaron correctamente.')
  }
  const rl = [['Entre 8 y 64 caracteres', pw.n.length >= 8 && pw.n.length <= 64], ['Mayúscula y minúscula', /[A-Z]/.test(pw.n) && /[a-z]/.test(pw.n)], ['Un número', /\d/.test(pw.n)], ['Un carácter especial', /[^A-Za-z0-9]/.test(pw.n)]] as [string, boolean][]
  const savePw = () => {
    const er: Record<string, string> = {}
    if (pw.cur !== user!.password) er.cur = 'La contraseña actual no es correcta.'
    if (!rl.every((x) => x[1])) er.n = 'La contraseña no cumple todos los requisitos.'
    if (pw.c !== pw.n) er.c = 'Las contraseñas no coinciden.'
    setErr(er); if (Object.keys(er).length) { toast('error', 'No se cambió la contraseña', 'Revise los campos marcados.'); return }
    updateUser({ password: pw.n }); setPw({ cur: '', n: '', c: '' }); toast('success', 'Contraseña actualizada', 'Use la nueva contraseña la próxima vez que ingrese.')
  }
  const tabs = [['perfil', 'Datos', UserRound], ['seguridad', 'Seguridad', KeyRound], ['preferencias', 'Preferencias', SlidersHorizontal], ['permisos', 'Mis permisos', Shield]] as const
  const caps = role === 'sysadmin' ? [['Ver usuarios activos y suspender cuentas', true], ['Administrar documentos y colecciones del RAG', true], ['Configurar la recuperación del RAG', true], ['Ver caracterizaciones, asesoramiento y planes', false]] as [string, boolean][] : CAPS[role!]
  const setPref = (k: 'notify' | 'motion' | 'tips', v: boolean) => { updateUser({ prefs: { ...user!.prefs, [k]: v } }); toast('success', 'Preferencia guardada', 'El cambio se aplicó correctamente.') }
  return (
    <>
      <div className="anim-up edge-strong relative overflow-hidden rounded-[2rem] bg-white">
        <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#4c1d95] to-[#c2410c] transition-all duration-700" style={{ backgroundImage: `linear-gradient(135deg, #1e1b4b, ${color}, #ea580c)` }}>
          <div aria-hidden="true" className="anim-orbit absolute -right-10 -top-20 size-72 rounded-full border-2 border-dashed border-white/25" /><div aria-hidden="true" className="anim-aurora absolute left-1/3 top-4 size-40 rounded-full bg-white/20 blur-3xl" /></div>
        <div className="relative flex flex-wrap items-end justify-between gap-5 px-8 pb-8">
          <div className="flex items-end gap-5"><span className="-mt-14 grid size-28 place-items-center rounded-[2rem] border-4 border-white text-3xl font-bold text-white shadow-xl transition-colors duration-500" style={{ background: color }}>{initials}</span>
            <div className="pb-1"><h1 className="text-3xl">{name}</h1><p className="mt-1 text-slate-600">{title || 'Agregue su cargo'} · {user!.email}</p><div className="mt-3 flex flex-wrap gap-2"><Badge tone="brand">{ROLE_LABEL[role!]}</Badge>{org && role !== 'sysadmin' && <Badge tone="slate"><Building2 size={12} />{org.name}</Badge>}</div></div></div>
        </div>
      </div>
      <div role="tablist" aria-label="Secciones del perfil" className="edge-strong mt-6 flex gap-1 overflow-x-auto rounded-full bg-white p-1.5 no-scrollbar">{tabs.map(([id, l, I]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition duration-300', tab === id ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100')}><I size={16} />{l}</button>)}</div>
      <div key={tab} className="anim-up mt-6">
        {tab === 'perfil' && <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card className="!p-8"><h2 className="text-lg">Información personal</h2><div className="mt-6 space-y-5"><Input label="Nombre" value={name} error={err.name} onChange={(e) => setName(e.target.value)} /><Input label="Cargo" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej.: Líder de ingeniería" /><Input label="Correo electrónico" value={user!.email} disabled hint="El correo no se puede cambiar." />
            <div className="flex items-center justify-between gap-3"><Button variant="ghost" disabled={!dirty} onClick={() => { setName(user!.name); setTitle(user!.title); setColor(user!.color) }}>Descartar</Button><Button onClick={saveProfile} disabled={!dirty} icon={<Check size={16} />}>Guardar cambios</Button></div></div></Card>
          <Card className="!p-8"><h2 className="flex items-center gap-2 text-lg"><Palette size={18} className="text-coral" />Color de su avatar</h2><p className="mt-1 text-sm text-slate-600">Así lo verá su equipo.</p><div className="mt-6 flex flex-wrap gap-3">{AVATAR_COLORS.map((c) => <Tip key={c} text={c}><button onClick={() => setColor(c)} aria-label={`Color ${c}`} aria-pressed={color === c} className="grid size-12 place-items-center rounded-2xl text-white transition duration-300 hover:-translate-y-1 hover:rotate-6" style={{ background: c, boxShadow: color === c ? `0 0 0 4px #fff, 0 0 0 7px ${c}` : 'none' }}>{color === c && <Check size={20} />}</button></Tip>)}</div>
            <div className="mt-8 flex items-center gap-4 rounded-3xl bg-alabaster p-5"><span className="grid size-14 place-items-center rounded-2xl font-bold text-white" style={{ background: color }}>{initials}</span><div><p className="font-semibold">{name}</p><p className="text-xs text-slate-600">Vista previa</p></div><Camera size={18} className="ml-auto text-slate-400" /></div></Card></div>}
        {tab === 'seguridad' && <div className="grid max-w-3xl gap-5">
          <Card className="!p-8"><h2 className="text-lg">Cambiar contraseña</h2><div className="mt-6 space-y-5"><PasswordInput label="Contraseña actual" value={pw.cur} error={err.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /><PasswordInput label="Nueva contraseña" value={pw.n} error={err.n} onChange={(e) => setPw({ ...pw, n: e.target.value })} />
            {pw.n && <ul className="anim-up grid gap-1.5 rounded-2xl bg-alabaster p-4 sm:grid-cols-2">{rl.map(([t, ok]) => <li key={t} className={cn('flex items-center gap-2 text-xs', ok ? 'text-emerald-700' : 'text-slate-600')}>{ok ? <Check size={13} /> : <X size={13} />}{t}</li>)}</ul>}
            <PasswordInput label="Confirmar nueva contraseña" value={pw.c} error={err.c} onChange={(e) => setPw({ ...pw, c: e.target.value })} /><div className="text-right"><Button onClick={savePw} disabled={!pw.cur || !pw.n}>Actualizar contraseña</Button></div></div></Card>
          <Card className="flex items-center gap-4 !p-6"><span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><Monitor size={22} /></span><div className="flex-1"><p className="font-semibold">Este dispositivo</p><p className="text-sm text-slate-600">Sesión activa ahora</p></div><Badge tone="green"><CircleCheck size={12} />Activa</Badge></Card>
          <Card className="!border-red-200 !p-8"><h2 className="text-lg text-red-800">Zona de riesgo</h2><p className="mt-2 text-sm text-slate-600">Restablece los datos de prueba de este navegador: cuentas, caracterizaciones, plan y documentos.</p>
            <Button variant="danger" className="mt-5" icon={<Trash2 size={16} />} onClick={async () => { if (await confirm({ title: '¿Restablecer todos los datos?', message: 'Se borrará todo lo guardado en este navegador y volverá a los datos de prueba.', confirmLabel: 'Restablecer', danger: true, requireText: 'RESTABLECER' })) { reset(); setSession(null); toast('success', 'Datos restablecidos', 'Vuelva a iniciar sesión para continuar.') } }}>Restablecer datos</Button></Card></div>}
        {tab === 'preferencias' && <Card className="max-w-3xl !p-8"><h2 className="text-lg">Preferencias</h2><ul className="mt-6 divide-y-2 divide-slate-100">{([['notify', 'Notificaciones de actividad', 'Avisos de invitaciones, acciones y decisiones del stack.', Mail], ['motion', 'Animaciones', 'Las transiciones decorativas ayudan a orientarse; desactívelas si le incomodan.', Eye], ['tips', 'Ayudas contextuales', 'Muestra recomendaciones breves en el panel.', Lock]] as const).map(([k, t, d, I]) => <li key={k} className="flex items-center gap-4 py-5"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><I size={19} /></span><div className="flex-1"><p className="font-semibold">{t}</p><p className="text-sm text-slate-600">{d}</p></div><Switch checked={user!.prefs[k]} onChange={(v) => setPref(k, v)} label={t} /></li>)}</ul></Card>}
        {tab === 'permisos' && <div className="max-w-3xl space-y-5"><Card className="!p-8"><h2 className="text-lg">{ROLE_LABEL[role!]}</h2>{role !== 'sysadmin' && <><p className="mt-1 text-sm text-slate-600">{role === 'colaborador' ? 'Fases que su administrador le habilitó:' : 'Acceso a las ocho fases.'}</p><div className="mt-4 flex flex-wrap gap-2">{(role === 'colaborador' ? member!.phases : phases).map((p) => <span key={p} className="rounded-full px-3.5 py-1.5 text-sm font-semibold" style={{ background: PCOL[p].t, color: PCOL[p].d }}>{phaseOf(p).name}</span>)}</div></>}
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">{caps.map(([t, ok]) => <li key={t} className={cn('flex items-center gap-3 rounded-2xl px-4 py-3 text-sm', ok ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500')}>{ok ? <Check size={16} /> : <X size={16} />}{t}</li>)}</ul></Card></div>}
      </div>
    </>
  )
}
export { Search }
