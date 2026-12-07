import { useState } from 'react'
import { Check, KeyRound, Mail, MailCheck, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Link, useRouter, usePageMeta } from '@/routing/router'
import { PCOL, PHASES } from '@/domain/data'
import { makeUser, ROLE_SHORT, useStore } from '@/store'
import { AuthLayout } from '../components/layouts'
import { Button, Input, PasswordInput, Tip, cn, useUI } from '../components/ui'
import { Ring } from '../components/visuals'
import { DEMO_ACCOUNTS } from '@/mock/demo-accounts'

const EMAIL = /^[A-Za-z0-9_.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/
const LOCK = 'ema-lock'
const rules = (p: string) => [
  ['Entre 8 y 64 caracteres', p.length >= 8 && p.length <= 64], ['Una letra mayúscula', /[A-Z]/.test(p)], ['Una letra minúscula', /[a-z]/.test(p)], ['Un número', /\d/.test(p)], ['Un carácter especial', /[^A-Za-z0-9]/.test(p)],
] as [string, boolean][]

/* ── Paneles laterales únicos ── */
function LoginAside() {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange-300">Bienvenido de nuevo</p>
      <h2 className="font-display mt-5 max-w-md text-5xl leading-[1.04]">Retome justo <span className="text-gradient">donde lo dejó.</span></h2>
      <div className="relative mt-12 h-72 max-w-md">
        <div className="anim-float absolute left-0 top-0 w-64 rounded-[1.75rem] border border-white/15 bg-white/10 p-5 backdrop-blur">
          <p className="font-mono text-[10px] uppercase tracking-widest text-violet-200">Su caracterización</p>
          <div className="mt-3 flex items-center gap-4"><Ring pct={65} size={84} stroke={8} /><div><p className="text-sm font-semibold">78 de 120</p><p className="text-xs text-slate-300">preguntas respondidas</p></div></div>
        </div>
        <div className="anim-float-slow absolute bottom-0 right-0 w-72 rounded-[1.75rem] border border-white/15 bg-white/10 p-5 backdrop-blur">
          <p className="font-mono text-[10px] uppercase tracking-widest text-violet-200">Avance por fase</p>
          <div className="mt-3 space-y-2.5">{PHASES.slice(0, 5).map((p, i) => <div key={p.id} className="flex items-center gap-3"><span className="w-8 font-mono text-[10px] text-slate-300">{p.id}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full origin-left rounded-full" style={{ width: `${[78, 62, 45, 30, 55][i]}%`, background: PCOL[p.id].c, animation: `grow-x 1.4s ${i * 120}ms both` }} /></div></div>)}</div>
        </div>
        <span className="anim-pop absolute right-4 top-6 flex items-center gap-2 rounded-full bg-coral px-4 py-2 text-xs font-semibold shadow-lg" style={{ animationDelay: '600ms' }}><Sparkles size={13} />+3 prácticas esta semana</span>
      </div>
    </div>
  )
}
function RegisterAside() {
  const steps = [['Cree su cuenta', 'Un minuto, sin tarjeta'], ['Registre su organización', 'Invite a su equipo'], ['Obtenga su diagnóstico', 'Sepa qué mejorar primero']]
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange-300">Empiece gratis</p>
      <h2 className="font-display mt-5 max-w-md text-5xl leading-[1.04]">Tres pasos para <span className="text-gradient">su primer diagnóstico.</span></h2>
      <ol className="relative mt-12 max-w-sm space-y-6 before:absolute before:bottom-4 before:left-[21px] before:top-4 before:w-0.5 before:bg-white/20">
        {steps.map(([t, d], i) => <li key={t} className="anim-up relative flex items-center gap-5" style={{ animationDelay: `${i * 250}ms` }}><span className="relative z-10 grid size-11 place-items-center rounded-full font-mono text-sm font-bold" style={{ background: [PCOL.PLA.c, PCOL.DES.c, PCOL.PRU.c][i] }}>{i === 0 ? <Check size={18} /> : i + 1}</span><span><span className="block font-semibold">{t}</span><span className="text-sm text-slate-300">{d}</span></span></li>)}
      </ol>
      <div className="anim-float mt-12 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 py-3 backdrop-blur"><span className="rounded-full bg-emerald-500 px-3 py-1 font-mono text-[11px] font-bold">GRATIS</span><span className="text-sm">Plan sin IA, sin límite de tiempo</span></div>
    </div>
  )
}
function ForgotAside() {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange-300">Acceso seguro</p>
      <h2 className="font-display mt-5 max-w-md text-5xl leading-[1.04]">Le ayudamos a <span className="text-gradient">volver a entrar.</span></h2>
      <div className="relative mx-auto mt-12 grid h-64 max-w-sm place-items-center">
        <span className="anim-orbit absolute size-60 rounded-full border border-dashed border-white/25" /><span className="anim-orbit-rev absolute size-44 rounded-full border border-white/15" />
        <span className="anim-float grid size-24 place-items-center rounded-[1.75rem] bg-brand-gradient shadow-[0_0_60px_rgba(124,58,237,.7)]"><ShieldCheck size={44} /></span>
        <span className="anim-float-slow absolute left-2 top-8 grid size-14 place-items-center rounded-2xl bg-coral shadow-lg"><Mail size={24} /></span>
        <span className="anim-float absolute bottom-6 right-4 grid size-14 place-items-center rounded-2xl bg-emerald-500 shadow-lg"><KeyRound size={24} /></span>
      </div>
      <ul className="mt-8 max-w-sm space-y-3 text-sm text-slate-300">{['Escriba su correo', 'Revise su bandeja de entrada', 'Cree una nueva contraseña'].map((t, i) => <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-white/15 font-mono text-[11px]">{i + 1}</span>{t}</li>)}</ul>
    </div>
  )
}

export function Login() {
  usePageMeta('Iniciar sesión', 'Acceda a su organización en EMA DevOps.', true)
  const { findUser, setSession } = useStore()
  const { navigate } = useRouter()
  const { toast } = useUI()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const lock = JSON.parse(localStorage.getItem(LOCK) || '{"n":0,"until":0}')
    if (lock.until > Date.now()) { const m = 'Ha superado el número máximo de intentos de inicio de sesión. Su cuenta permanecerá bloqueada durante 15 minutos antes de permitir nuevos intentos.'; setErr(m); toast('error', 'Cuenta bloqueada temporalmente', m); return }
    if (!EMAIL.test(email) || email.length > 100) { setErr('Ingrese una dirección de correo electrónico válida.'); return }
    setBusy(true); setErr('')
    setTimeout(() => {
      const u = findUser(email)
      if (u && u.password === pw) {
        if (u.status === 'suspendido') { const m = 'Su cuenta está suspendida. Contacte al administrador del sistema.'; setErr(m); toast('error', 'Cuenta suspendida', m); setBusy(false); return }
        localStorage.removeItem(LOCK); setSession(u.email); toast('auth', 'Inicio de sesión exitoso', 'Bienvenido(a).')
        navigate(u.system ? '/admin/panel' : '/app/dashboard')
      } else {
        const n = lock.n + 1
        localStorage.setItem(LOCK, JSON.stringify(n >= 5 ? { n: 0, until: Date.now() + 15 * 60000 } : { n, until: 0 }))
        const m = n >= 5 ? 'Ha superado el número máximo de intentos de inicio de sesión. Su cuenta permanecerá bloqueada durante 15 minutos antes de permitir nuevos intentos.' : 'Correo electrónico y/o contraseña son incorrectos, por favor intente de nuevo.'
        setErr(m); toast('error', 'No pudimos iniciar sesión', m); setBusy(false)
      }
    }, 700)
  }
  return (
    <AuthLayout title="Qué bueno verle de nuevo" subtitle="Ingrese para continuar con la mejora de su proceso." aside={<LoginAside />}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Correo electrónico" type="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="usuario@dominio.com" required />
        <PasswordInput label="Contraseña" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        {err && <p role="alert" className="anim-pop rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-800">{err}</p>}
        <div className="text-[13px]"><Tip text="Le enviaremos instrucciones para restablecerla"><Link to="/forgot-password" className="font-semibold text-brand hover:underline">¿Olvidó su contraseña?</Link></Tip></div>
        <Tip text={!email || !pw ? 'Complete correo y contraseña para continuar' : 'Iniciar sesión'}><span className="block"><Button type="submit" size="lg" className="w-full" loading={busy} disabled={!email || !pw}>Iniciar sesión</Button></span></Tip>
      </form>
      <div className="mt-8 rounded-3xl border-2 border-dashed border-slate-300 p-5">
        <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Cuentas de prueba · un clic para rellenar</p>
        <div className="flex flex-wrap gap-2">{DEMO_ACCOUNTS.map(([l, e, p, c]) => <button key={e} type="button" onClick={() => { setEmail(e); setPw(p); setErr('') }} className="rounded-full border-2 px-3.5 py-1.5 text-[12px] font-semibold transition hover:-translate-y-0.5" style={{ borderColor: c + '66', color: c, background: c + '12' }}>{l}</button>)}</div>
      </div>
      <p className="mt-8 text-center text-sm text-slate-600">¿Aún no tiene cuenta? <Link to="/register" className="font-semibold text-brand hover:underline">Regístrese</Link></p>
    </AuthLayout>
  )
}

export function Register() {
  usePageMeta('Crear cuenta', 'Cree su cuenta gratuita en EMA DevOps y registre su organización.', true)
  const { findUser, addUser } = useStore()
  const { navigate } = useRouter()
  const { toast } = useUI()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const r = rules(f.pw), strength = r.filter((x) => x[1]).length
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!f.name) er.name = 'Este campo es obligatorio.'
    else if (!/^[A-Za-z0-9_.]{4,30}$/.test(f.name)) er.name = 'Use de 4 a 30 caracteres: letras, números, guion bajo o punto.'
    if (!f.email) er.email = 'Este campo es obligatorio.'
    else if (!EMAIL.test(f.email)) er.email = 'Ingrese una dirección de correo electrónico válida.'
    else if (findUser(f.email)) er.email = 'El correo electrónico ingresado ya se encuentra registrado.'
    if (!f.pw) er.pw = 'Este campo es obligatorio.'
    else if (strength < 5) er.pw = 'La contraseña no cumple todos los requisitos.'
    if (!f.pw2) er.pw2 = 'Este campo es obligatorio.'
    else if (f.pw2 !== f.pw) er.pw2 = 'Las contraseñas no coinciden.'
    setErr(er)
    if (Object.keys(er).length) { toast('error', 'Revise el formulario', 'Algunos campos necesitan corrección.'); return }
    setBusy(true)
    setTimeout(() => { addUser(makeUser(f.name, f.email, f.pw)); toast('auth', 'Registro realizado correctamente', 'Ya puede iniciar sesión con sus credenciales.'); navigate('/login') }, 800)
  }
  return (
    <AuthLayout title="Cree su cuenta gratis" subtitle="Un par de datos y estará listo para su primer diagnóstico." aside={<RegisterAside />}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Nombre de usuario" autoComplete="username" value={f.name} onChange={set('name')} error={err.name} tip="De 4 a 30 caracteres: letras, números, guion bajo (_) y punto (.)" required />
        <Input label="Correo electrónico" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={err.email} required />
        <PasswordInput label="Contraseña" autoComplete="new-password" value={f.pw} onChange={set('pw')} error={err.pw} required />
        {f.pw && (<div className="anim-up rounded-2xl bg-alabaster p-4" aria-live="polite">
          <div className="mb-3 flex gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors duration-500', i < strength ? (strength < 3 ? 'bg-orange-400' : strength < 5 ? 'bg-electric' : 'bg-emerald-500') : 'bg-slate-200')} />)}</div>
          <ul className="grid gap-1.5 sm:grid-cols-2">{r.map(([t, ok]) => <li key={t} className={cn('flex items-center gap-2 text-xs transition', ok ? 'text-emerald-700' : 'text-slate-600')}>{ok ? <Check size={13} /> : <X size={13} />}{t}</li>)}</ul></div>)}
        <PasswordInput label="Confirmar contraseña" autoComplete="new-password" value={f.pw2} onChange={set('pw2')} error={err.pw2} required />
        <Button type="submit" size="lg" className="mt-2 w-full" loading={busy}>Registrarme</Button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600">¿Ya tiene cuenta? <Link to="/login" className="font-semibold text-brand hover:underline">Inicie sesión</Link></p>
    </AuthLayout>
  )
}

export function Forgot() {
  usePageMeta('Recuperar contraseña', 'Solicite instrucciones para restablecer su contraseña.', true)
  const { toast } = useUI()
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!EMAIL.test(email)) { setErr('Ingrese una dirección de correo electrónico válida.'); return }
    setErr(''); setBusy(true)
    setTimeout(() => { setBusy(false); setSent(true); toast('auth', 'Revise su correo', 'Si la dirección está registrada, recibirá instrucciones en unos minutos.') }, 900)
  }
  return (
    <AuthLayout title="Recupere su acceso" subtitle="Escriba su correo y le enviaremos un enlace para crear una nueva contraseña." aside={<ForgotAside />}>
      {sent ? (
        <div className="anim-pop rounded-3xl border-2 border-blue-200 bg-blue-50 p-8 text-center"><MailCheck className="mx-auto text-blue-600" size={36} /><h2 className="mt-4 text-lg">Instrucciones en camino</h2><p className="mt-2 text-sm text-slate-600">Si <strong>{email}</strong> está registrado, el mensaje llegará pronto. Revise también la carpeta de correo no deseado.</p><Button variant="secondary" className="mt-6" to="/login">Volver a iniciar sesión</Button></div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Input label="Correo electrónico" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={err} autoComplete="email" required />
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!email}>Enviar instrucciones</Button>
          <p className="text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">← Volver a iniciar sesión</Link></p>
        </form>)}
    </AuthLayout>
  )
}
export { ROLE_SHORT }
