import { useMemo, useRef, useState } from 'react'
import { Activity, Boxes, Database, FileUp, FlaskConical, Library, ListTree, Loader2, Pencil, Play, RefreshCcw, RotateCcw, Save, Search, ShieldBan, ShieldCheck, Trash2, UploadCloud, UserCheck, Users, Cpu, Building2 } from 'lucide-react'
import { usePageMeta } from '@/routing/router'
import { DOC_TYPES } from '@/domain/data'
import { ROLE_LABEL, ROLE_SHORT, uid, useStore, type KDoc, type User } from '@/store'
import { Badge, Beacon, Button, Card, CountUp, Drawer, Empty, Help, Input, PageHeader, Select, Switch, Tip, cn, fmtDate, useUI } from '../components/ui'
import { Donut } from '../components/visuals'

const tone = { indexado: 'green', procesando: 'amber', error: 'red' } as const
const ago = (iso: string) => { const h = (Date.now() - new Date(iso).getTime()) / 3600000; return h < 1 ? 'hace minutos' : h < 24 ? `hace ${Math.round(h)} h` : h < 48 ? 'ayer' : fmtDate(iso) }

/* ───────────── Panel del sistema ───────────── */
export function SysPanel() {
  usePageMeta('Panel del sistema', 'Estado general de usuarios y base de conocimiento.', true)
  const { db, docs } = useStore()
  const act = db.users.filter((u) => u.status === 'activo')
  const hoy = act.filter((u) => Date.now() - new Date(u.lastSeen).getTime() < 86400000).length
  const idx = docs.filter((d) => d.status === 'indexado').length
  const chunks = docs.reduce((a, d) => a + d.chunks, 0)
  const role = (u: User) => (u.system ? 'Admin sistema' : (db.orgs[u.activeOrg ?? '']?.members.find((m) => m.email === u.email)?.role === 'colaborador' ? 'Colaborador' : 'Admin organización'))
  const roles = ['Admin sistema', 'Admin organización', 'Colaborador'].map((r, i) => ({ label: r, value: db.users.filter((u) => role(u) === r).length, color: ['#e11d48', '#7c3aed', '#ea580c'][i] }))
  const week = [14, 22, 19, 31, 27, 12, hoy * 6]
  const stats = [[Users, 'Usuarios activos hoy', hoy, '#7c3aed', '#f5f0ff'], [UserCheck, 'Cuentas activas', act.length, '#16a34a', '#f0fdf4'], [Building2, 'Organizaciones', Object.keys(db.orgs).length, '#ea580c', '#fff7ed'], [Database, 'Fragmentos indexados', chunks, '#2563eb', '#eff6ff']] as const
  return (
    <>
      <PageHeader eyebrow="Administración del sistema" title="Panel del sistema" text="Vista general de las personas que usan la plataforma y del estado de la base de conocimiento." actions={<Beacon label="Algunos datos son de demostración" />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([I, l, n, c, t], i) => <Card key={l} hover className="anim-up !p-5"><span className="grid size-11 place-items-center rounded-2xl" style={{ background: t, color: c }}><I size={20} /></span><p className="mt-4 font-mono text-4xl font-semibold" style={{ animationDelay: `${i * 70}ms` }}><CountUp to={n} /></p><p className="text-sm text-slate-600">{l}</p></Card>)}</div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="!p-7"><h2 className="text-lg">Ingresos de los últimos 7 días</h2><div className="mt-6 flex h-44 items-end gap-3" role="img" aria-label="Ingresos por día">{week.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><span className="font-mono text-[11px] text-slate-600">{v}</span><div className="w-full origin-bottom rounded-t-2xl" style={{ height: `${(v / Math.max(...week)) * 100}%`, minHeight: 8, background: i === 6 ? 'linear-gradient(#f97316,#7c3aed)' : '#c4b5fd', animation: `grow-y .9s ${i * 80}ms cubic-bezier(.16,1,.3,1) both` }} /><span className="text-[11px] text-slate-500">{['L', 'M', 'X', 'J', 'V', 'S', 'D'][i]}</span></div>)}</div></Card>
        <Card className="!p-7"><h2 className="mb-5 text-lg">Usuarios por rol</h2><Donut data={roles} center={`${db.users.length}`} sub="usuarios" /></Card>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="!p-7"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg">Salud de la base de conocimiento</h2><Badge tone={docs.some((d) => d.status === 'error') ? 'red' : 'green'}>{docs.some((d) => d.status === 'error') ? 'Requiere atención' : 'Saludable'}</Badge></div>
          <Donut data={[{ label: 'Indexados', value: idx, color: '#16a34a' }, { label: 'Procesando', value: docs.filter((d) => d.status === 'procesando').length, color: '#eab308' }, { label: 'Con error', value: docs.filter((d) => d.status === 'error').length, color: '#ef4444' }]} center={`${docs.length}`} sub="documentos" /></Card>
        <Card className="!p-7"><h2 className="mb-5 text-lg">Últimos accesos</h2><ul className="space-y-3">{[...db.users].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen)).slice(0, 5).map((u) => <li key={u.email} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full text-xs font-bold text-white" style={{ background: u.color }}>{u.name.slice(0, 2).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{u.name}</p><p className="text-xs text-slate-600">{role(u)}</p></div><span className="font-mono text-[11px] text-slate-500">{ago(u.lastSeen)}</span></li>)}</ul></Card>
      </div>
    </>
  )
}

/* ───────────── Usuarios ───────────── */
export function UsersPage() {
  usePageMeta('Usuarios activos', 'Consulte y gestione las cuentas de la plataforma.', true)
  const { db, updateUsers, user: me } = useStore()
  const { toast, confirm } = useUI()
  const [q, setQ] = useState('')
  const [st, setSt] = useState<'todos' | 'activo' | 'suspendido'>('activo')
  const [sel, setSel] = useState<User | null>(null)
  const list = db.users.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase()) && (st === 'todos' || u.status === st))
  const roleOf = (u: User) => (u.system ? ROLE_LABEL.sysadmin : u.orgIds.length ? db.orgs[u.activeOrg ?? u.orgIds[0]]?.members.find((m) => m.email === u.email)?.role === 'colaborador' ? ROLE_LABEL.colaborador : ROLE_LABEL.orgadmin : 'Sin organización')
  const toggle = async (u: User) => {
    const sus = u.status === 'activo'
    if (!(await confirm({ title: sus ? '¿Suspender esta cuenta?' : '¿Reactivar esta cuenta?', message: sus ? `${u.name} no podrá iniciar sesión hasta que se reactive.` : `${u.name} podrá volver a iniciar sesión.`, confirmLabel: sus ? 'Suspender' : 'Reactivar', danger: sus }))) return
    updateUsers((us) => us.map((x) => (x.email === u.email ? { ...x, status: sus ? 'suspendido' : 'activo' } : x))); setSel(null); toast('success', sus ? 'Cuenta suspendida' : 'Cuenta reactivada', u.name)
  }
  return (
    <>
      <PageHeader eyebrow="Administración del sistema" title="Usuarios" text="Personas con acceso a la plataforma. Aquí solo se gestiona el estado de las cuentas; su información de trabajo permanece privada de cada organización." />
      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b-2 border-slate-100 p-5">
          <div className="relative min-w-52 flex-1"><Search size={16} className="absolute left-4 top-3.5 text-slate-500" /><input aria-label="Buscar usuarios" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o correo" className="field h-11 w-full rounded-full pl-11 pr-4 text-sm" /></div>
          <div className="flex gap-2" role="group" aria-label="Estado">{(['activo', 'suspendido', 'todos'] as const).map((s) => <button key={s} onClick={() => setSt(s)} aria-pressed={st === s} className={cn('rounded-full border-2 px-3.5 py-2 text-[13px] font-semibold capitalize transition', st === s ? 'border-ink bg-ink text-white' : 'border-slate-300 text-slate-700 hover:border-slate-400')}>{s === 'activo' ? 'Activos' : s === 'suspendido' ? 'Suspendidos' : 'Todos'}</button>)}</div>
        </div>
        {list.length === 0 ? <div className="p-8"><Empty icon={<Users size={28} />} title="Sin resultados" text="No hay usuarios que coincidan con el filtro." /></div> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Usuarios de la plataforma</caption>
            <thead className="bg-alabaster font-mono text-[11px] uppercase tracking-wider text-slate-600"><tr><th scope="col" className="p-5">Usuario</th><th scope="col" className="p-5">Rol</th><th scope="col" className="p-5">Organizaciones</th><th scope="col" className="p-5">Último acceso</th><th scope="col" className="p-5">Estado</th><th scope="col" className="p-5"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody>{list.map((u) => (
              <tr key={u.email} className="border-t-2 border-slate-100 transition hover:bg-brand-soft/30"><td className="p-5"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full text-xs font-bold text-white" style={{ background: u.color }}>{u.name.slice(0, 2).toUpperCase()}</span><div><p className="font-semibold">{u.name}</p><p className="text-xs text-slate-600">{u.email}</p></div></div></td>
                <td className="p-5"><Badge tone={u.system ? 'red' : 'brand'}>{roleOf(u)}</Badge></td><td className="p-5 font-mono tabular-nums">{u.orgIds.length}</td><td className="p-5 text-slate-600">{ago(u.lastSeen)}</td>
                <td className="p-5"><Badge tone={u.status === 'activo' ? 'green' : 'red'}>{u.status}</Badge></td>
                <td className="p-5"><div className="flex justify-end gap-1"><Tip text="Ver detalle"><button aria-label={`Ver a ${u.name}`} onClick={() => setSel(u)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100"><Users size={16} /></button></Tip>
                  {u.email !== me!.email && !u.system && <Tip text={u.status === 'activo' ? 'Suspender cuenta' : 'Reactivar cuenta'}><button aria-label={u.status === 'activo' ? `Suspender a ${u.name}` : `Reactivar a ${u.name}`} onClick={() => toggle(u)} className={cn('grid size-9 place-items-center rounded-full', u.status === 'activo' ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50')}>{u.status === 'activo' ? <ShieldBan size={16} /> : <ShieldCheck size={16} />}</button></Tip>}</div></td></tr>))}</tbody></table></div>)}
      </Card>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} description={sel?.email} footer={sel && sel.email !== me!.email && !sel.system ? <Button variant={sel.status === 'activo' ? 'danger' : 'primary'} onClick={() => toggle(sel)} icon={sel.status === 'activo' ? <ShieldBan size={16} /> : <ShieldCheck size={16} />}>{sel.status === 'activo' ? 'Suspender cuenta' : 'Reactivar cuenta'}</Button> : undefined}>
        {sel && <div className="space-y-5"><div className="flex items-center gap-4 rounded-3xl bg-alabaster p-5"><span className="grid size-16 place-items-center rounded-2xl text-xl font-bold text-white" style={{ background: sel.color }}>{sel.name.slice(0, 2).toUpperCase()}</span><div><Badge tone={sel.status === 'activo' ? 'green' : 'red'}>{sel.status}</Badge><p className="mt-2 text-sm text-slate-600">{sel.title || 'Sin cargo'}</p></div></div>
          <dl className="space-y-4 text-sm">{[['Rol', roleOf(sel)], ['Organizaciones', sel.orgIds.map((id) => db.orgs[id]?.name).filter(Boolean).join(', ') || '—'], ['Último acceso', ago(sel.lastSeen)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b-2 border-slate-100 pb-3"><dt className="text-slate-600">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
          <p className="rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">Por privacidad, el administrador del sistema no accede a caracterizaciones, conversaciones ni planes de las organizaciones.</p></div>}
      </Drawer>
    </>
  )
}

/* ───────────── Documentos RAG ───────────── */
export function Knowledge() {
  usePageMeta('Documentos RAG', 'Administre los documentos, colecciones y trabajos de ingesta.', true)
  const { docs, updateDocs, user } = useStore()
  const { toast, confirm } = useUI()
  const [tab, setTab] = useState<'docs' | 'cols' | 'jobs'>('docs')
  const [q, setQ] = useState('')
  const [st, setSt] = useState('todos')
  const [up, setUp] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [meta, setMeta] = useState({ type: DOC_TYPES[0], collection: 'Guías', version: '1.0' })
  const [drag, setDrag] = useState(false)
  const [edit, setEdit] = useState<KDoc | null>(null)
  const inp = useRef<HTMLInputElement>(null)
  const list = useMemo(() => docs.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) && (st === 'todos' || d.status === st)), [docs, q, st])
  const index = (id: string) => setTimeout(() => { updateDocs((ds) => ds.map((d) => (d.id === id ? { ...d, status: 'indexado', chunks: 30 + Math.floor(Math.random() * 120) } : d))); toast('success', 'Documento indexado', 'Ya está disponible para los asistentes.') }, 3200)
  const add = () => {
    if (!file) { toast('error', 'Seleccione un archivo', 'Elija un PDF, DOCX, MD o TXT para cargar.'); return }
    if (file.size > 20 * 1024 * 1024) { toast('error', 'Archivo demasiado grande', 'El máximo es 20 MB.'); return }
    const d: KDoc = { id: uid(), name: file.name.replace(/\.[^.]+$/, ''), ...meta, chunks: 0, status: 'procesando', date: new Date().toISOString().slice(0, 10), owner: user!.name }
    updateDocs((ds) => [d, ...ds]); setUp(false); setFile(null); toast('success', 'Documento cargado', 'Comenzó la ingesta: fragmentado e indexación.'); index(d.id)
  }
  const retry = (d: KDoc) => { updateDocs((ds) => ds.map((x) => (x.id === d.id ? { ...x, status: 'procesando' } : x))); toast('info', 'Reintentando ingesta', d.name); index(d.id) }
  const del = async (d: KDoc) => {
    if (!(await confirm({ title: '¿Eliminar documento?', message: `“${d.name}” y sus ${d.chunks} fragmentos se quitarán del índice. Los asistentes dejarán de citarlo.`, confirmLabel: 'Eliminar', danger: true }))) return
    updateDocs((ds) => ds.filter((x) => x.id !== d.id)); toast('success', 'Documento eliminado', 'Se quitó del repositorio y del índice.')
  }
  const saveEdit = () => { if (!edit || !edit.name.trim()) { toast('error', 'Falta el nombre', 'El documento necesita un nombre.'); return } updateDocs((ds) => ds.map((x) => (x.id === edit.id ? edit : x))); setEdit(null); toast('success', 'Documento actualizado', 'Los metadatos se guardaron correctamente.') }
  const cols = [...new Set(docs.map((d) => d.collection))].map((c) => { const ds = docs.filter((d) => d.collection === c); return { c, n: ds.length, chunks: ds.reduce((a, d) => a + d.chunks, 0), ok: ds.filter((d) => d.status === 'indexado').length } })
  const chunks = docs.reduce((a, d) => a + d.chunks, 0)
  const tabs = [['docs', 'Documentos', Library], ['cols', 'Colecciones', Boxes], ['jobs', 'Trabajos', ListTree]] as const
  return (
    <>
      <PageHeader eyebrow="Administración del sistema" title="Documentos RAG" text="Las fuentes que cargue aquí fundamentan las respuestas de los asistentes en todas las organizaciones." actions={<Button icon={<UploadCloud size={17} />} onClick={() => setUp(true)}>Cargar documento</Button>} />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">{[['Documentos', docs.length, Library, '#7c3aed', '#f5f0ff'], ['Fragmentos', chunks, Database, '#2563eb', '#eff6ff'], ['Colecciones', cols.length, Boxes, '#ea580c', '#fff7ed']].map(([l, n, I, c, t]) => { const Ic = I as typeof Library; return <Card key={l as string} hover className="!p-5"><span className="grid size-11 place-items-center rounded-2xl" style={{ background: t as string, color: c as string }}><Ic size={20} /></span><p className="mt-4 font-mono text-4xl font-semibold"><CountUp to={n as number} /></p><p className="text-sm text-slate-600">{l as string}</p></Card> })}</div>
      <div role="tablist" aria-label="Secciones" className="edge-strong mb-6 flex gap-1 rounded-full bg-white p-1.5">{tabs.map(([id, l, I]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition duration-300', tab === id ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100')}><I size={16} />{l}</button>)}</div>
      {tab === 'docs' && <Card className="anim-up !p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b-2 border-slate-100 p-5">
          <div className="relative min-w-52 flex-1"><Search size={16} className="absolute left-4 top-3.5 text-slate-500" /><input aria-label="Buscar documentos" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar documento" className="field h-11 w-full rounded-full pl-11 pr-4 text-sm" /></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Estado">{['todos', 'indexado', 'procesando', 'error'].map((s) => <button key={s} onClick={() => setSt(s)} aria-pressed={st === s} className={cn('rounded-full border-2 px-3.5 py-2 text-[13px] font-semibold capitalize transition', st === s ? 'border-ink bg-ink text-white' : 'border-slate-300 text-slate-700 hover:border-slate-400')}>{s}</button>)}</div></div>
        {list.length === 0 ? <div className="p-8"><Empty icon={<Library size={28} />} title="Sin documentos" text="No hay documentos que coincidan con su búsqueda." /></div> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><caption className="sr-only">Documentos del repositorio</caption>
            <thead className="bg-alabaster font-mono text-[11px] uppercase tracking-wider text-slate-600"><tr><th scope="col" className="p-5">Documento</th><th scope="col" className="p-5">Colección</th><th scope="col" className="p-5">Versión</th><th scope="col" className="p-5">Fragmentos</th><th scope="col" className="p-5">Estado</th><th scope="col" className="p-5"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody>{list.map((d) => (
              <tr key={d.id} className="border-t-2 border-slate-100 transition hover:bg-brand-soft/30"><td className="p-5"><p className="font-semibold">{d.name}</p><p className="text-xs text-slate-600">{d.type} · {fmtDate(d.date)} · {d.owner}</p></td><td className="p-5"><Badge mono>{d.collection}</Badge></td><td className="p-5 font-mono text-xs">{d.version}</td><td className="p-5 font-mono tabular-nums">{d.chunks}</td>
                <td className="p-5"><Badge tone={tone[d.status]}>{d.status === 'procesando' && <Loader2 size={12} className="animate-spin" />}{d.status}</Badge></td>
                <td className="p-5"><div className="flex justify-end gap-1">{d.status === 'error' && <Tip text="Reintentar ingesta"><button aria-label="Reintentar" onClick={() => retry(d)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100"><RefreshCcw size={16} /></button></Tip>}<Tip text="Editar metadatos"><button aria-label={`Editar ${d.name}`} onClick={() => setEdit(d)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100"><Pencil size={16} /></button></Tip><Tip text="Eliminar documento"><button aria-label={`Eliminar ${d.name}`} onClick={() => del(d)} className="grid size-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></Tip></div></td></tr>))}</tbody></table></div>)}
      </Card>}
      {tab === 'cols' && <div className="anim-up grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cols.map((c, i) => <Card key={c.c} hover><div className="flex items-center justify-between"><h2 className="text-lg">{c.c}</h2><Badge mono>{c.n} doc.</Badge></div><p className="mt-4 font-mono text-3xl font-semibold tabular-nums">{c.chunks}</p><p className="text-sm text-slate-600">fragmentos</p><div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full origin-left rounded-full" style={{ width: `${(c.ok / c.n) * 100}%`, background: ['#7c3aed', '#ea580c', '#2563eb', '#16a34a'][i % 4], animation: 'grow-x 1s both' }} /></div><p className="mt-2 text-xs text-slate-600">{c.ok} de {c.n} indexados</p></Card>)}</div>}
      {tab === 'jobs' && <div className="anim-up space-y-3">{docs.map((d) => <Card key={d.id} className="!p-5"><div className="flex flex-wrap items-center gap-4"><span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', d.status === 'indexado' ? 'bg-emerald-50 text-emerald-600' : d.status === 'error' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600')}>{d.status === 'procesando' ? <Loader2 size={20} className="animate-spin" /> : <Cpu size={20} />}</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{d.name}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className={cn('h-full rounded-full', d.status === 'indexado' ? 'bg-emerald-500' : d.status === 'error' ? 'bg-red-500' : 'bg-amber-400')} style={{ width: d.status === 'procesando' ? '62%' : d.status === 'error' ? '38%' : '100%', transition: 'width 1s' }} /></div><p className="mt-1.5 font-mono text-[11px] text-slate-600">{d.status === 'indexado' ? 'Ingesta completa' : d.status === 'error' ? 'Error al extraer el texto del archivo' : 'Generando fragmentos…'}</p></div><Badge tone={tone[d.status]}>{d.status}</Badge>{d.status === 'error' && <Button size="sm" variant="secondary" onClick={() => retry(d)} icon={<RefreshCcw size={14} />}>Reintentar</Button>}</div></Card>)}</div>}

      <Drawer open={up} onClose={() => setUp(false)} title="Cargar documento" description="PDF, DOCX, MD o TXT de hasta 20 MB." footer={<><Button variant="secondary" onClick={() => setUp(false)}>Cancelar</Button><Button onClick={add} icon={<FileUp size={16} />}>Cargar e indexar</Button></>}>
        <div className="space-y-6">
          <div onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); setFile(e.dataTransfer.files[0] ?? null) }} className={cn('rounded-[1.75rem] border-2 border-dashed p-8 text-center transition', drag ? 'border-brand bg-brand-soft' : 'border-slate-300')}>
            <UploadCloud className="anim-float mx-auto text-brand" size={34} /><p className="mt-4 text-sm font-semibold">{file ? file.name : 'Arrastre su archivo aquí'}</p><p className="mt-1 text-xs text-slate-600">{file ? `${(file.size / 1024).toFixed(0)} KB` : 'o selecciónelo desde su equipo'}</p>
            <input ref={inp} type="file" accept=".pdf,.docx,.md,.txt" className="sr-only" aria-label="Seleccionar archivo" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /><Button variant="secondary" size="sm" className="mt-4" onClick={() => inp.current?.click()}>Elegir archivo</Button></div>
          <Select label="Tipo de fuente" value={meta.type} onChange={(e) => setMeta({ ...meta, type: e.target.value })}>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
          <Input label="Colección" tip="Agrupa documentos relacionados para la recuperación" value={meta.collection} onChange={(e) => setMeta({ ...meta, collection: e.target.value })} />
          <Input label="Versión" value={meta.version} onChange={(e) => setMeta({ ...meta, version: e.target.value })} /></div></Drawer>
      <Drawer open={!!edit} onClose={() => setEdit(null)} title="Editar documento" description="Actualice los metadatos de la fuente." footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={saveEdit} icon={<Save size={16} />}>Guardar</Button></>}>
        {edit && <div className="space-y-5"><Input label="Nombre" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /><Select label="Tipo de fuente" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</Select><Input label="Colección" value={edit.collection} onChange={(e) => setEdit({ ...edit, collection: e.target.value })} /><Input label="Versión" value={edit.version} onChange={(e) => setEdit({ ...edit, version: e.target.value })} /></div>}</Drawer>
    </>
  )
}

/* ───────────── Recuperación RAG ───────────── */
export function Rag() {
  usePageMeta('Recuperación RAG', 'Pruebe consultas y ajuste los parámetros de recuperación.', true)
  const { docs, rag, setRag } = useStore()
  const { toast } = useUI()
  const [cfg, setCfg] = useState(rag)
  const [pq, setPq] = useState('')
  const [res, setRes] = useState<{ doc: string; frag: string; score: number }[] | null>(null)
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(cfg) !== JSON.stringify(rag)
  const search = (e: React.FormEvent) => {
    e.preventDefault(); if (!pq.trim()) return
    setBusy(true); setRes(null)
    setTimeout(() => { const ok = docs.filter((d) => d.status === 'indexado'); setRes(ok.slice(0, Math.min(cfg.topK, ok.length)).map((d, i) => ({ doc: d.name, frag: `Fragmento relacionado con “${pq.trim()}”: …se recomienda adoptar la práctica de forma gradual, con evidencia mínima y revisión periódica…`, score: +(0.91 - i * 0.07).toFixed(2) }))); setBusy(false) }, 900)
  }
  const sliders: [keyof typeof cfg, string, number, number, number, string, string][] = [['chunk', 'Tamaño de fragmento', 128, 1024, 64, 'tokens', 'Fragmentos más pequeños son más precisos; más grandes dan más contexto.'], ['overlap', 'Solapamiento', 0, 256, 16, 'tokens', 'Evita cortar ideas entre fragmentos.'], ['topK', 'Fragmentos recuperados (top k)', 1, 10, 1, '', 'Cuántos fragmentos se entregan al asistente.'], ['hybrid', 'Peso de la búsqueda semántica', 0, 100, 5, '%', 'El resto corresponde a la búsqueda por palabras clave.']]
  return (
    <>
      <PageHeader eyebrow="Administración del sistema" title="Recuperación RAG" text="Pruebe cómo se recuperan los fragmentos y ajuste los parámetros que usan todos los asistentes." actions={<Beacon label="Puntajes simulados" />} />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="!p-7"><div className="mb-5 flex items-center gap-3"><FlaskConical className="text-brand" /><h2 className="text-xl">Playground</h2><Help text="Simulación: los puntajes son de demostración, no una métrica evaluada." /></div>
          <form onSubmit={search} className="flex flex-wrap items-end gap-4"><Input className="min-w-56 flex-1" label="Consulta de prueba" value={pq} onChange={(e) => setPq(e.target.value)} placeholder="Ej.: ¿cómo empezar con integración continua?" /><Button type="submit" loading={busy} icon={<Play size={16} />} disabled={!pq.trim()}>Recuperar</Button></form>
          {res && <ol className="mt-7 space-y-3">{res.map((r, i) => <li key={r.doc} className="anim-up rounded-3xl border-2 border-slate-200 p-5" style={{ animationDelay: `${i * 90}ms` }}><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{i + 1}. {r.doc}</p><Tip text="Puntaje simulado de recuperación"><Badge mono tone="brand">{r.score.toFixed(2)}</Badge></Tip></div><p className="mt-2 rounded-2xl bg-alabaster p-4 font-mono text-xs leading-relaxed text-slate-600">{r.frag}</p></li>)}</ol>}
          {!res && !busy && <div className="mt-8 grid place-items-center rounded-3xl border-2 border-dashed border-slate-300 py-12 text-center text-sm text-slate-600"><Activity className="anim-float mb-3 text-slate-400" />Escriba una consulta para ver qué fragmentos se recuperarían.</div>}
        </Card>
        <Card className="!p-7"><h2 className="mb-6 text-xl">Parámetros</h2>
          <div className="space-y-6">{sliders.map(([k, l, min, max, step, u, h]) => <div key={k}><div className="mb-2 flex items-center justify-between text-sm"><label htmlFor={`r-${k}`} className="flex items-center gap-1.5 font-medium">{l}<Help text={h} /></label><span className="font-mono text-sm font-semibold text-brand">{cfg[k] as number}{u && ` ${u}`}</span></div><input id={`r-${k}`} type="range" min={min} max={max} step={step} value={cfg[k] as number} onChange={(e) => setCfg({ ...cfg, [k]: Number(e.target.value) })} className="h-2 w-full cursor-pointer accent-brand" /></div>)}
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-alabaster p-4"><div><p className="text-sm font-medium">Reordenar resultados</p><p className="text-xs text-slate-600">Mejora la precisión con un paso extra.</p></div><Switch checked={cfg.rerank} onChange={(v) => setCfg({ ...cfg, rerank: v })} label="Reordenar resultados" /></div></div>
          <div className="mt-7 flex justify-between gap-3"><Button variant="ghost" disabled={!dirty} onClick={() => setCfg(rag)} icon={<RotateCcw size={15} />}>Descartar</Button><Button disabled={!dirty} onClick={() => { setRag(cfg); toast('success', 'Parámetros guardados', 'La nueva configuración se aplicó a la recuperación.') }} icon={<Save size={16} />}>Guardar</Button></div></Card>
      </div>
    </>
  )
}
