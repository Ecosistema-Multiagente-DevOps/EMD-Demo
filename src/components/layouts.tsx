import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowRight, Bell, Building2, Check, ChevronDown, ChevronsLeft, ChevronsRight, ClipboardList, CornerDownLeft, Database, Gauge, History, LayoutDashboard, Layers, ListChecks, LogOut, Menu, MessagesSquare, Search, Target, UserCog, Users, Wrench, Plus, type LucideIcon } from 'lucide-react'
import { Link, useRouter } from '@/routing/router'
import { ROLE_LABEL, useStore, type Role } from '@/store'
import { Badge, Button, Logo, Overlay, Popover, cn, useUI } from './ui'

export const homeFor = (r: Role | null) => (r === 'sysadmin' ? '/admin/panel' : '/app/dashboard')

const PUBLIC_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/about', label: 'Sobre nosotros' },
  { to: '/como-funciona', label: 'Cómo funciona' },
  { to: '/contacto', label: 'Contacto' },
]

function ScrollBar() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => { const h = document.documentElement.scrollHeight - innerHeight; setP(h > 0 ? scrollY / h : 0) }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-brand via-indigo-vib to-coral" style={{ transform: `scaleX(${p})` }} />
}

export function Navbar() {
  const { path } = useRouter()
  const { user, role } = useStore()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [path])
  return (
    <header className={cn('glass sticky top-0 z-50 border-b-2 transition duration-300', scrolled ? 'border-slate-200 shadow-float' : 'border-transparent')}>
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <Link to="/" aria-label="EMA DevOps, ir al inicio"><Logo /></Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 rounded-full border-2 border-slate-200 bg-white/80 p-1 lg:flex">
          {PUBLIC_LINKS.map((l) => {
            const active = path === l.to
            return <Link key={l.to} to={l.to} className={cn('relative rounded-full px-5 py-2 text-[13.5px] font-semibold transition duration-300', active ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-ink')}>{l.label}</Link>
          })}
        </nav>
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? <Button to={homeFor(role)} size="sm" iconRight={<ArrowRight size={15} />}>Ir a mi panel</Button> : (<>
            <Button to="/login" variant="ghost" size="sm">Iniciar sesión</Button>
            <Button to="/register" size="sm" iconRight={<ArrowRight size={15} />}>Crear cuenta</Button></>)}
        </div>
        <button onClick={() => setOpen(true)} aria-label="Abrir menú de navegación" className="grid size-11 place-items-center rounded-full border-2 border-slate-300 transition hover:bg-slate-50 lg:hidden"><Menu size={20} /></button>
      </div>
      <ScrollBar />
      <Overlay open={open} onClose={() => setOpen(false)} side="right" label="Menú" width="max-w-sm">
        <div className="flex h-full flex-col p-7">
          <div className="mb-8 flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="grid size-10 place-items-center rounded-full border-2 border-slate-200">✕</button></div>
          <nav aria-label="Móvil" className="flex flex-col gap-1.5">{PUBLIC_LINKS.map((l, i) => <Link key={l.to} to={l.to} style={{ animationDelay: `${i * 60}ms` }} className="anim-up rounded-2xl px-4 py-3.5 text-xl font-semibold transition hover:bg-brand-soft hover:text-brand-deep">{l.label}</Link>)}</nav>
          <div className="mt-auto flex flex-col gap-3">{user ? <Button to={homeFor(role)}>Ir a mi panel</Button> : (<><Button to="/register">Crear cuenta</Button><Button to="/login" variant="secondary">Iniciar sesión</Button></>)}</div>
        </div>
      </Overlay>
    </header>
  )
}

const FOOT: { title: string; links: [string, string][] }[] = [
  { title: 'Producto', links: [['Inicio', '/'], ['Cómo funciona', '/como-funciona'], ['Planes y precios', '/planes']] },
  { title: 'Proyecto', links: [['Sobre nosotros', '/about'], ['Contacto', '/contacto']] },
  { title: 'Cuenta', links: [['Iniciar sesión', '/login'], ['Crear cuenta', '/register'], ['Recuperar contraseña', '/forgot-password']] },
  { title: 'Legal', links: [['Licencia privada', '/licencia'], ['Mapa del sitio', '/mapa-del-sitio']] },
]
export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-slate-200 bg-alabaster">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[14vw] font-bold leading-none tracking-tighter text-slate-200/60">EMA∞DevOps</div>
      <div className="relative mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-600">Asesoramiento para adoptar buenas prácticas DevOps, a la medida de las Empresas Muy Pequeñas.</p>
            <div className="mt-6 flex flex-wrap gap-2"><Badge mono>ISO/IEC 29110</Badge><Badge mono>WCAG 2.2 AA</Badge></div>
          </div>
          <nav aria-label="Mapa del sitio" className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {FOOT.map((c) => (
              <div key={c.title}>
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">{c.title}</h2>
                <ul className="mt-5 space-y-3">{c.links.map(([l, to]) => <li key={l}><Link to={to} className="group inline-flex items-center gap-1 text-sm text-slate-700 transition hover:text-brand">{l}<ArrowRight size={12} className="-translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" /></Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t-2 border-slate-200 pt-8 text-[13px] text-slate-600 md:flex-row md:items-center md:justify-between">
          <p>Proyecto académico de la <strong className="font-semibold text-slate-800">Universidad del Valle</strong>. Referentes: ISO/IEC 29110. No constituye certificación.</p>
          <p className="font-mono text-xs">© 2026 EMA DevOps · Licencia privada · Todos los derechos reservados</p>
        </div>
      </div>
    </footer>
  )
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const { path } = useRouter()
  return (<><Navbar /><main id="contenido" key={path} tabIndex={-1} className="page-in outline-none">{children}</main><Footer /></>)
}

/* ───────────── Layout de aplicación ───────────── */
interface NavItem { to: string; label: string; icon: LucideIcon; color: string }
const ORG_NAV = (r: Role): NavItem[] => [
  { to: '/app/dashboard', label: 'Panel', icon: LayoutDashboard, color: '#a78bfa' },
  { to: '/app/caracterizacion', label: r === 'colaborador' ? 'Mi caracterización' : 'Caracterización', icon: ClipboardList, color: '#fb923c' },
  { to: '/app/diagnostico', label: 'Diagnóstico', icon: Target, color: '#38bdf8' },
  { to: '/app/asesoramiento', label: 'Asesoramiento', icon: MessagesSquare, color: '#e879f9' },
  { to: '/app/plan-mejora', label: 'Plan de mejora', icon: ListChecks, color: '#4ade80' },
  { to: '/app/stack', label: 'Stack tecnológico', icon: Layers, color: '#fbbf24' },
  { to: '/app/historial', label: 'Historial', icon: History, color: '#fb7185' },
  { to: '/app/organizacion', label: r === 'colaborador' ? 'Mi equipo' : 'Organización', icon: Building2, color: '#818cf8' },
]
const SYS_NAV: NavItem[] = [
  { to: '/admin/panel', label: 'Panel del sistema', icon: Gauge, color: '#a78bfa' },
  { to: '/admin/usuarios', label: 'Usuarios activos', icon: Users, color: '#fb923c' },
  { to: '/admin/conocimiento', label: 'Documentos RAG', icon: Database, color: '#38bdf8' },
  { to: '/admin/rag', label: 'Recuperación RAG', icon: Search, color: '#4ade80' },
]
export const navFor = (r: Role | null): NavItem[] => (r === 'sysadmin' ? SYS_NAV : r ? ORG_NAV(r) : [])

function SideNav({ collapsed, onNavigate, onLogout }: { collapsed: boolean; onNavigate?: () => void; onLogout: () => void }) {
  const { path } = useRouter()
  const { role } = useStore()
  const row = (n: NavItem) => {
    const active = path === n.to || (n.to !== '/app/dashboard' && path.startsWith(n.to))
    const I = n.icon
    return (
      <li key={n.to}>
        <Link to={n.to} onClick={onNavigate} aria-label={collapsed ? n.label : undefined}
          className={cn('group relative flex items-center rounded-2xl transition duration-300 ease-out-expo', collapsed ? 'mx-auto size-12 justify-center' : 'gap-3.5 px-3 py-2.5', active ? 'bg-white/[0.12] text-white' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white')}>
          {active && <span className="absolute -left-4 top-1/2 h-7 w-1.5 -translate-y-1/2 rounded-r-full" style={{ background: n.color, boxShadow: `0 0 14px ${n.color}` }} />}
          <span className="grid size-9 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ background: active ? n.color : n.color + '26', color: active ? '#0b0b1e' : n.color }}><I size={18} strokeWidth={2.2} /></span>
          {!collapsed && <span className="truncate text-[14px] font-medium">{n.label}</span>}
        </Link>
      </li>
    )
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav aria-label="Aplicación" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-2">
        <ul className="space-y-1.5">{navFor(role).map(row)}</ul>
      </nav>
      <div className="space-y-1.5 border-t border-white/10 px-4 pt-4">
        <ul><li>{row({ to: '/app/perfil', label: 'Mi perfil', icon: UserCog, color: '#2dd4bf' })}</li></ul>
        <button onClick={onLogout} aria-label="Cerrar sesión" className={cn('group flex w-full items-center rounded-2xl text-slate-300 transition duration-300 hover:bg-red-500/15 hover:text-red-300', collapsed ? 'mx-auto size-12 justify-center' : 'gap-3.5 px-3 py-2.5')}>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-red-500/15 text-red-300 transition group-hover:translate-x-0.5"><LogOut size={18} /></span>{!collapsed && <span className="text-[14px] font-medium">Cerrar sesión</span>}
        </button>
      </div>
    </div>
  )
}

function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { navigate } = useRouter()
  const { role } = useStore()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const items = useMemo(() => [...navFor(role), { to: '/app/perfil', label: 'Mi perfil', icon: UserCog, color: '' }, { to: '/', label: 'Sitio público', icon: Search, color: '' }].filter((n) => n.label.toLowerCase().includes(q.toLowerCase())), [q, role])
  useEffect(() => { setQ(''); setI(0) }, [open])
  const go = (to: string) => { onClose(); navigate(to) }
  return (
    <Overlay open={open} onClose={onClose} label="Búsqueda global" width="max-w-xl">
      <div className="flex items-center gap-3 border-b-2 border-slate-100 px-6 py-4">
        <Search size={18} className="text-slate-500" />
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} aria-label="Buscar página o acción" placeholder="Ir a… (Caracterización, Plan de mejora)"
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) } if (e.key === 'Enter' && items[i]) go(items[i].to) }}
          className="h-8 flex-1 bg-transparent text-[15px] outline-none placeholder:text-slate-500" />
        <kbd className="rounded-lg border-2 border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-500">Esc</kbd>
      </div>
      <ul className="max-h-80 overflow-y-auto p-3" role="listbox">
        {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">Sin resultados para “{q}”.</li>}
        {items.map((n, idx) => { const I = n.icon; return (
          <li key={n.to} role="option" aria-selected={idx === i}><button onMouseEnter={() => setI(idx)} onClick={() => go(n.to)} className={cn('flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition', idx === i ? 'bg-brand-soft text-brand-deep' : 'text-slate-700')}>
            <I size={17} />{n.label}{idx === i && <CornerDownLeft size={14} className="ml-auto" />}</button></li>) })}
      </ul>
    </Overlay>
  )
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, org, me, role, db, setSession, updateMe, draft, switchOrg } = useStore()
  const { navigate, path } = useRouter()
  const { confirm, toast } = useUI()
  const [menu, setMenu] = useState(false)
  const [pal, setPal] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('ema-sb') === '1')
  useEffect(() => { localStorage.setItem('ema-sb', collapsed ? '1' : '0') }, [collapsed])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal(true) } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [])
  useEffect(() => setMenu(false), [path])

  const notes = useMemo(() => {
    const n: { id: string; title: string; text: string; to: string; tone: 'amber' | 'blue' | 'green' | 'red' }[] = []
    if (role === 'sysadmin') {
      const err = db.docs.filter((d) => d.status === 'error').length
      if (err) n.push({ id: 'err' + err, title: `${err} documento(s) con error`, text: 'La ingesta falló. Reintente o revise el archivo.', to: '/admin/conocimiento', tone: 'red' })
      const sus = db.users.filter((u) => u.status === 'suspendido').length
      if (sus) n.push({ id: 'sus' + sus, title: `${sus} cuenta(s) suspendida(s)`, text: 'Revise si debe reactivarlas.', to: '/admin/usuarios', tone: 'amber' })
      return n
    }
    const answered = Object.keys(draft.answers).length
    if (answered > 0) n.push({ id: 'draft' + answered, title: 'Caracterización sin terminar', text: `Lleva ${answered} respuestas guardadas. Retómela donde quedó.`, to: '/app/caracterizacion/evaluar', tone: 'amber' })
    const pend = org?.plan.filter((p) => p.status !== 'hecha').length ?? 0
    if (pend) n.push({ id: 'plan' + pend, title: `${pend} acciones abiertas`, text: 'Su plan de mejora tiene acciones pendientes o en curso.', to: '/app/plan-mejora', tone: 'blue' })
    const open = Object.values(org?.stack ?? {}).filter((s) => !s.adopted && s.proposals.length).length
    if (open) n.push({ id: 'stk' + open, title: `${open} herramienta(s) por decidir`, text: 'Hay propuestas esperando votos o decisión.', to: '/app/stack', tone: 'blue' })
    const inv = role === 'orgadmin' ? org?.members.filter((m) => m.status === 'pendiente').length ?? 0 : 0
    if (inv) n.push({ id: 'inv' + inv, title: 'Invitaciones pendientes', text: `${inv} persona(s) aún no aceptan su invitación.`, to: '/app/organizacion', tone: 'amber' })
    if (org?.assessments.length) n.push({ id: 'last' + org.assessments[org.assessments.length - 1].id, title: 'Diagnóstico disponible', text: 'Consulte su nivel de adopción por fase.', to: '/app/diagnostico', tone: 'green' })
    return n
  }, [org, draft, role, db.docs, db.users])
  const unread = notes.filter((x) => !me.read.includes(x.id))

  const logout = async () => {
    const ok = await confirm({ title: '¿Cerrar sesión?', message: 'Sus respuestas guardadas se conservan. Tendrá que iniciar sesión de nuevo para continuar.', confirmLabel: 'Cerrar sesión' })
    if (!ok) return
    setSession(null); navigate('/login'); toast('auth', 'Sesión cerrada', 'Su sesión se cerró de forma segura.')
  }
  const current = [...navFor(role), { to: '/app/perfil', label: 'Mi perfil' }].find((n) => path.startsWith(n.to))
  const myOrgs = user!.orgIds.map((id) => db.orgs[id]).filter(Boolean)

  return (
    <div className="flex min-h-screen bg-[#f4f5fb]">
      <aside className={cn('sidebar-bg sticky top-0 z-40 hidden h-screen shrink-0 flex-col py-6 transition-[width] duration-500 ease-out-expo lg:flex', collapsed ? 'w-[92px]' : 'w-[288px]')}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="anim-aurora absolute -left-10 bottom-10 size-56 rounded-full bg-coral/20 blur-3xl" /><div className="anim-aurora absolute -right-16 top-24 size-48 rounded-full bg-brand/30 blur-3xl" style={{ animationDelay: '-6s' }} /></div>
        <div className={cn('relative mb-8 flex items-center', collapsed ? 'justify-center' : 'px-6')}><Link to="/" aria-label="Ir al sitio público"><Logo light mark={collapsed} /></Link></div>
        <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Ampliar menú lateral' : 'Contraer menú lateral'} aria-expanded={!collapsed}
          className="group absolute -right-4 top-[92px] z-50 grid size-8 place-items-center rounded-full border-2 border-white bg-brand text-white shadow-[0_8px_20px_-6px_rgba(124,58,237,.8)] transition duration-300 hover:scale-110 hover:bg-coral">
          {collapsed ? <ChevronsRight size={16} className="transition group-hover:translate-x-0.5" /> : <ChevronsLeft size={16} className="transition group-hover:-translate-x-0.5" />}
        </button>
        <div className="relative flex min-h-0 flex-1 flex-col"><SideNav collapsed={collapsed} onLogout={logout} /></div>
      </aside>
      <Overlay open={menu} onClose={() => setMenu(false)} side="left" label="Navegación" width="max-w-[300px]">
        <div className="sidebar-bg flex h-full flex-col rounded-r-[2rem] py-6"><div className="mb-8 px-6"><Logo light /></div><SideNav collapsed={false} onNavigate={() => setMenu(false)} onLogout={() => { setMenu(false); logout() }} /></div>
      </Overlay>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b-2 border-slate-200 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenu(true)} aria-label="Abrir navegación" className="grid size-10 place-items-center rounded-full border-2 border-slate-300 lg:hidden"><Menu size={19} /></button>
            <nav aria-label="Migas de pan" className="hidden items-center gap-2 text-sm sm:flex"><span className="text-slate-500">{role === 'sysadmin' ? 'Sistema' : 'Aplicación'}</span><span className="text-slate-300">/</span><span className="font-semibold">{current?.label ?? 'Panel'}</span></nav>
            {role !== 'sysadmin' && (
              <Popover align="left" width="w-72" trigger={({ toggle, open }) => (
                <button onClick={toggle} aria-expanded={open} aria-label="Cambiar organización activa" className="edge flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold transition hover:-translate-y-0.5"><Building2 size={15} className="text-brand" /><span className="max-w-36 truncate">{org?.name ?? 'Sin organización'}</span><ChevronDown size={14} className={cn('transition', open && 'rotate-180')} /></button>)}>
                {(close) => (<div><p className="px-4 pb-1 pt-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">Organización activa</p>
                  {myOrgs.map((o) => <button key={o.id} onClick={() => { switchOrg(o.id); close(); toast('info', 'Organización cambiada', `Ahora trabaja en ${o.name}.`); navigate('/app/dashboard') }} className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left text-sm transition hover:bg-slate-50"><span><span className="block font-semibold">{o.name}</span><span className="text-xs text-slate-500">{ROLE_LABEL[o.members.find((m) => m.email === user!.email)?.role ?? 'orgadmin']}</span></span>{o.id === org?.id && <Check size={16} className="text-brand" />}</button>)}
                  <Link to="/app/organizacion" onClick={close} className="mt-1 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-brand hover:bg-brand-soft"><Plus size={15} />Crear organización</Link></div>)}
              </Popover>)}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setPal(true)} aria-label="Abrir búsqueda global" className="edge flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm text-slate-600 transition hover:-translate-y-0.5"><Search size={16} /><span className="hidden md:inline">Buscar</span><kbd className="hidden rounded-md border-2 border-slate-200 px-1.5 font-mono text-[10px] md:inline">Ctrl K</kbd></button>
            <Popover width="w-[22rem]" trigger={({ toggle, open }) => (
              <button onClick={toggle} aria-expanded={open} aria-label={`Notificaciones, ${unread.length} sin leer`} className="edge relative grid size-10 place-items-center rounded-full bg-white transition hover:-translate-y-0.5"><Bell size={18} className={unread.length ? 'anim-wiggle' : ''} />{unread.length > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-white bg-coral anim-pulse-ring" />}</button>)}>
              {(close) => (<div>
                <div className="flex items-center justify-between px-4 py-3"><p className="font-semibold">Notificaciones</p><button className="text-xs font-semibold text-brand hover:underline" onClick={() => updateMe((d) => ({ ...d, read: notes.map((x) => x.id) }))}>Marcar como leídas</button></div>
                {notes.length === 0 && <p className="px-4 pb-6 pt-2 text-sm text-slate-500">Todo al día. No hay novedades por ahora.</p>}
                <ul>{notes.map((x) => (<li key={x.id}><Link to={x.to} onClick={close} className="flex gap-3 rounded-2xl px-4 py-3 transition hover:bg-slate-50"><span className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', me.read.includes(x.id) ? 'bg-slate-300' : x.tone === 'amber' ? 'bg-amber-400' : x.tone === 'blue' ? 'bg-electric' : x.tone === 'red' ? 'bg-red-500' : 'bg-emerald-500')} /><span><span className="block text-sm font-semibold">{x.title}</span><span className="block text-[13px] text-slate-500">{x.text}</span></span></Link></li>))}</ul></div>)}
            </Popover>
            <Popover width="w-72" trigger={({ toggle, open }) => (
              <button onClick={toggle} aria-expanded={open} aria-label="Menú de usuario" className="edge flex h-10 items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 transition hover:-translate-y-0.5"><span className="grid size-8 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: user!.color }}>{user!.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><span className="hidden max-w-28 truncate text-[13px] font-semibold sm:block">{user!.name.split(' ')[0]}</span><ChevronDown size={14} className={cn('transition', open && 'rotate-180')} /></button>)}>
              {(close) => (<div>
                <div className="px-4 py-3"><p className="truncate text-sm font-semibold">{user!.name}</p><p className="truncate text-xs text-slate-500">{user!.email}</p><Badge className="mt-2" tone="brand">{ROLE_LABEL[role!]}</Badge></div>
                <div className="my-1 border-t-2 border-slate-100" />
                <Link to="/app/perfil" onClick={close} className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm hover:bg-slate-50"><UserCog size={16} />Mi perfil</Link>
                <button onClick={() => { close(); logout() }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-red-700 hover:bg-red-50"><LogOut size={16} />Cerrar sesión</button></div>)}
            </Popover>
          </div>
        </header>
        <main id="contenido" key={path} tabIndex={-1} className="page-in mx-auto w-full max-w-[1200px] flex-1 px-5 pb-32 pt-10 outline-none sm:px-8 lg:pt-12">{children}</main>
      </div>
      <Palette open={pal} onClose={() => setPal(false)} />
    </div>
  )
}

export function AuthLayout({ title, subtitle, children, aside }: { title: string; subtitle: string; children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[#0b0b1e] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="anim-aurora absolute -right-24 -top-24 size-[460px] rounded-full bg-brand/40 blur-3xl" />
        <div aria-hidden="true" className="anim-aurora absolute -bottom-32 -left-20 size-[420px] rounded-full bg-coral/25 blur-3xl" style={{ animationDelay: '-7s' }} />
        <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-[0.07] invert" />
        <Link to="/" className="relative" aria-label="Ir al inicio"><Logo light /></Link>
        <div className="relative">{aside}</div>
        <p className="relative font-mono text-xs text-slate-400">Universidad del Valle · ISO/IEC 29110</p>
      </div>
      <div className="flex flex-col bg-white px-5 py-8 sm:px-12">
        <div className="mb-10 flex items-center justify-between lg:hidden"><Link to="/"><Logo /></Link></div>
        <div className="anim-up m-auto w-full max-w-[430px]"><h1 className="text-3xl">{title}</h1><p className="mt-2.5 text-[15px] text-slate-600">{subtitle}</p><div className="mt-9">{children}</div></div>
        <Link to="/" className="mt-10 self-center text-[13px] font-medium text-slate-600 hover:text-brand">← Volver al sitio</Link>
      </div>
    </div>
  )
}
export { ArrowRight, Button }
