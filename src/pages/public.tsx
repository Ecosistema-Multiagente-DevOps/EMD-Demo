import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, ClipboardList, FileLock2, Headphones, Lightbulb, Minus, Rocket, SearchX, Send, ShieldAlert, Sparkles, Target, MessagesSquare, Handshake, Lock, MailCheck } from 'lucide-react'
import { Link, useRouter, usePageMeta } from '@/routing/router'
import { PCOL, PHASES, SCALE, norm } from '@/domain/data'
import { useViewProgress } from '@/utils/scroll'
import { useStore } from '@/store'
import { Badge, Button, Card, Input, Magnetic, PasswordInput, Reveal, Select, TextArea, Tilt, Tip, cn, useUI } from '../components/ui'
import { DevOpsLoop } from '../components/visuals'
import { AuthLayout } from '../components/layouts'

export const Wrap = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn('mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12', className)}>{children}</div>
export const Eyebrow = ({ children }: { children: ReactNode }) => <p className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{children}</p>
export const Head = ({ eyebrow, title, text, center }: { eyebrow: string; title: ReactNode; text?: string; center?: boolean }) => (
  <Reveal className={cn('mb-14 max-w-2xl', center && 'mx-auto text-center')}>
    <Eyebrow>{eyebrow}</Eyebrow><h2 className="text-3xl sm:text-5xl sm:leading-[1.05]">{title}</h2>
    {text && <p className="mt-5 text-base leading-relaxed text-slate-600">{text}</p>}
  </Reveal>
)

/* ───────────── Planes ───────────── */
const PLANS = [
  { id: 'free', name: 'Gratis', tag: 'Sin IA', price: [0, 0], blurb: 'Para dar el primer paso con orden y sin costo.', color: '#0891b2', cta: 'Empezar gratis', to: '/register',
    feats: ['Caracterización por las 8 fases', 'Diagnóstico y gráficos de avance', 'Plan de mejora con seguimiento', 'Stack tecnológico del equipo', 'Hasta 5 integrantes · 1 organización'], off: ['Agentes de asesoramiento', 'Reporte final con recomendaciones'] },
  { id: 'pro', name: 'Pro', tag: 'Con IA', price: [29, 23], blurb: 'El acompañamiento de tres agentes, en cada fase.', color: '#7c3aed', cta: 'Probar Pro', to: '/register', hot: true,
    feats: ['Todo lo del plan Gratis', 'Agentes DEV, OPS y Medición Continua', 'Chat flotante que conoce su fase', 'Recomendaciones con fuentes citadas', 'Reporte final descargable', 'Hasta 25 integrantes · historial ilimitado'], off: [] as string[] },
  { id: 'ent', name: 'Enterprise', tag: 'A la medida', price: [-1, -1], blurb: 'Para organizaciones que necesitan control y acompañamiento.', color: '#ea580c', cta: 'Hablar con nosotros', to: '/contacto',
    feats: ['Todo lo del plan Pro', 'Su propia base de documentos', 'Instalación privada y datos bajo su control', 'Inicio de sesión corporativo (SSO)', 'Varias organizaciones y roles a medida', 'Soporte prioritario y capacitación'], off: [] as string[] },
]
export function Plans() {
  const [annual, setAnnual] = useState(true)
  return (
    <div>
      <div className="mb-10 flex justify-center"><div role="group" aria-label="Facturación" className="edge-strong relative flex rounded-full bg-white p-1">
        <span aria-hidden="true" className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-500 ease-out-expo" style={{ transform: annual ? 'translateX(100%)' : 'none' }} />
        {[['Mensual', false], ['Anual · -20%', true]].map(([l, v]) => <button key={l as string} onClick={() => setAnnual(v as boolean)} aria-pressed={annual === v} className={cn('relative z-10 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors', annual === v ? 'text-white' : 'text-slate-600')}>{l as string}</button>)}</div></div>
      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((p, i) => {
          const price = p.price[annual ? 1 : 0]
          return (
            <Reveal key={p.id} delay={i * 100}><Tilt max={5} className="h-full"><div className={cn('spot relative flex h-full flex-col rounded-[2rem] p-8 transition duration-500', p.hot ? 'bg-ink text-white shadow-[0_30px_70px_-24px_rgba(124,58,237,.7)]' : 'edge-strong bg-white')}
              onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }}>
              {p.hot && <span className="absolute -top-3.5 left-8 rounded-full bg-coral px-4 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-white">Más elegido</span>}
              <div className="flex items-center justify-between"><h3 className="text-2xl">{p.name}</h3><span className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ background: p.hot ? 'rgba(255,255,255,.12)' : p.color + '1f', color: p.hot ? '#ddd6fe' : p.color }}>{p.tag}</span></div>
              <p className={cn('mt-3 text-sm leading-relaxed', p.hot ? 'text-slate-300' : 'text-slate-600')}>{p.blurb}</p>
              <p className="mt-7 flex items-end gap-1.5">{price < 0 ? <span className="text-4xl font-semibold tracking-tight">A convenir</span> : <><span className="text-5xl font-semibold tracking-tight tabular-nums">${price}</span><span className={cn('mb-1.5 text-sm', p.hot ? 'text-slate-400' : 'text-slate-500')}>USD / mes{price > 0 && ' · por organización'}</span></>}</p>
              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {p.feats.map((f) => <li key={f} className="flex gap-3"><Check size={17} className="mt-0.5 shrink-0" style={{ color: p.hot ? '#fdba74' : p.color }} />{f}</li>)}
                {p.off.map((f) => <li key={f} className="flex gap-3 text-slate-400"><Minus size={17} className="mt-0.5 shrink-0" />{f}</li>)}
              </ul>
              <Button to={p.to} size="lg" variant={p.hot ? 'primary' : 'secondary'} className={cn('mt-9 w-full', p.hot && '!bg-coral hover:!bg-orange-600')} iconRight={<ArrowRight size={17} />}>{p.cta}</Button>
            </div></Tilt></Reveal>)
        })}
      </div>
      <p className="mt-8 text-center text-xs text-slate-500">Valores de referencia en dólares, sujetos a confirmación antes del lanzamiento comercial. El plan Gratis no requiere tarjeta.</p>
    </div>
  )
}

export function PlansPage() {
  usePageMeta('Planes y precios', 'Plan Gratis sin IA, plan Pro con agentes de IA y plan Enterprise a la medida para su organización.')
  const rows: [string, boolean | string, boolean | string, boolean | string][] = [
    ['Caracterización por fases', true, true, true], ['Diagnóstico con gráficos de avance', true, true, true], ['Plan de mejora y seguimiento', true, true, true], ['Stack tecnológico del equipo', true, true, true],
    ['Integrantes', '5', '25', 'Sin límite'], ['Agentes de asesoramiento', false, true, true], ['Chat flotante por fase', false, true, true], ['Reporte final de recomendaciones', false, true, true],
    ['Base de documentos propia', false, false, true], ['Instalación privada y SSO', false, false, true], ['Soporte', 'Comunidad', 'Correo', 'Prioritario'],
  ]
  const faq = [['¿Por qué la IA tiene un costo?', 'Los agentes necesitan capacidad de cómputo, una base de documentos mantenida y soporte. El plan Gratis existe para que nadie tenga que pagar por empezar a ordenar su proceso.'], ['¿Puedo cambiar de plan luego?', 'Sí. Su caracterización, plan y equipo se conservan al pasar de Gratis a Pro.'], ['¿Qué incluye Enterprise?', 'Un acompañamiento a la medida: instalación privada, documentos propios y soporte dedicado. Hablemos para dimensionarlo.']]
  return (
    <>
      <section className="relative overflow-hidden bg-alabaster py-24"><div aria-hidden="true" className="anim-aurora absolute -right-20 -top-20 size-96 rounded-full bg-orange-200/60 blur-3xl" /><Wrap className="relative"><div className="anim-up mx-auto max-w-3xl text-center"><Eyebrow>Planes y precios</Eyebrow><h1 className="font-display text-4xl leading-[1.05] sm:text-6xl">Empiece gratis. <span className="text-gradient">Sume IA cuando la necesite.</span></h1><p className="mt-6 text-lg text-slate-600">Tres formas de avanzar según el tamaño de su equipo y lo que espera de la herramienta.</p></div></Wrap></section>
      <section className="py-20"><Wrap><Plans /></Wrap></section>
      <section className="bg-alabaster py-20"><Wrap><Head eyebrow="Comparativa" title="Lado a lado." />
        <Reveal><div className="edge-strong overflow-x-auto rounded-[2rem] bg-white"><table className="w-full min-w-[620px] text-left text-sm"><caption className="sr-only">Comparativa de planes</caption>
          <thead className="font-mono text-[11px] uppercase tracking-wider text-slate-600"><tr><th scope="col" className="p-5">Función</th>{PLANS.map((p) => <th key={p.id} scope="col" className="p-5" style={{ color: p.color }}>{p.name}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]} className="border-t-2 border-slate-100 transition hover:bg-brand-soft/40"><th scope="row" className="p-5 font-medium">{r[0]}</th>{r.slice(1).map((v, i) => <td key={i} className="p-5">{v === true ? <Check size={18} className="text-emerald-600" aria-label="Incluido" /> : v === false ? <Minus size={18} className="text-slate-300" aria-label="No incluido" /> : <span className="font-mono text-xs">{v as string}</span>}</td>)}</tr>)}</tbody></table></div></Reveal></Wrap></section>
      <section className="py-20"><Wrap className="max-w-3xl"><Head eyebrow="Sobre los costos" title="Preguntas frecuentes." /><div className="space-y-3">{faq.map(([q, a]) => (
        <details key={q} className="edge group rounded-3xl bg-white p-6 transition open:shadow-float"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">{q}<span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-lg transition duration-300 group-open:rotate-45 group-open:bg-brand group-open:text-white">+</span></summary><p className="mt-4 text-sm leading-relaxed text-slate-600">{a}</p></details>))}</div></Wrap></section>
    </>
  )
}

/* ───────────── Inicio ───────────── */
function MiniDemo() {
  const [pi, setPi] = useState(0)
  const [val, setVal] = useState<number | null>(null)
  const ph = PHASES[pi], qu = ph.questions[0], col = PCOL[ph.id]
  const pts = val === null ? 0 : norm(qu, val), yn = qu.type === 'yn'
  const opts = yn ? [{ v: 1, label: 'Sí', hint: 'Lo hacemos' }, { v: 0, label: 'No', hint: 'Aún no' }] : SCALE
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <div role="tablist" aria-label="Fases DevOps" className="flex flex-wrap content-start gap-2.5">
        {PHASES.map((p, i) => { const c = PCOL[p.id]; return (
          <button key={p.id} role="tab" aria-selected={i === pi} onClick={() => { setPi(i); setVal(null) }} className="rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition duration-300 hover:-translate-y-1" style={i === pi ? { background: c.c, borderColor: c.c, color: '#fff', boxShadow: `0 14px 28px -12px ${c.c}` } : { borderColor: c.c + '55', color: c.d, background: c.t }}>
            <span className="mr-2 font-mono text-[11px] opacity-70">{p.id}</span>{p.name}</button>) })}
      </div>
      <div className="edge-strong rounded-[2rem] bg-white p-8" key={qu.id}>
        <div className="anim-up">
          <span className="rounded-full px-3 py-1 font-mono text-[11px] font-bold" style={{ background: col.t, color: col.d }}>{qu.id}</span>
          <h3 className="mt-4 text-xl leading-snug">{qu.text}</h3>
          <div role="radiogroup" aria-label="Respuesta" className={cn('mt-6 grid gap-2', yn ? 'grid-cols-2' : 'grid-cols-5')}>
            {opts.map((s) => <Tip key={s.v} text={`${s.label}: ${s.hint}`}><button role="radio" aria-checked={val === s.v} onClick={() => setVal(s.v)} className={cn('w-full rounded-2xl border-2 py-3.5 font-mono text-sm font-semibold transition duration-200 hover:-translate-y-1', val === s.v ? 'scale-105 text-white' : 'border-slate-300 bg-slate-100 hover:bg-slate-200')} style={val === s.v ? { background: col.c, borderColor: col.c } : undefined}>{yn ? s.label : s.v}</button></Tip>)}
          </div>
          <div className="mt-6 min-h-24 rounded-2xl bg-alabaster p-5 text-sm leading-relaxed text-slate-600">
            {val === null ? 'Responda y vea cómo puntúa esta pregunta del instrumento.' : (<div className="anim-up"><p className="font-mono text-xs uppercase tracking-wider" style={{ color: col.d }}>Puntúa {pts} de 1 · {qu.practice}</p><p className="mt-2">{pts === 0 ? qu.tip : 'Cuenta como práctica adoptada. El asistente le ayudaría a sostenerla y medirla.'}</p></div>)}
          </div>
        </div>
      </div>
    </div>
  )
}

const STATEMENT = 'Mejorar su proceso de software no tiene que ser un salto al vacío. Con un diagnóstico claro, un plan por fases y un asistente que explica cada práctica, cada semana es un paso medible.'
function Statement() {
  const [ref, p] = useViewProgress<HTMLDivElement>()
  const words = STATEMENT.split(' ')
  return (
    <section ref={ref} className="relative overflow-hidden bg-ink py-32 text-white">
      <div aria-hidden="true" className="anim-aurora absolute -left-24 top-0 size-[420px] rounded-full bg-brand/40 blur-3xl" /><div aria-hidden="true" className="anim-aurora absolute -right-24 bottom-0 size-[420px] rounded-full bg-coral/25 blur-3xl" style={{ animationDelay: '-7s' }} />
      <Wrap className="relative"><Eyebrow>Nuestra convicción</Eyebrow>
        <p className="font-display max-w-5xl text-3xl font-semibold leading-[1.18] sm:text-5xl lg:text-6xl" aria-label={STATEMENT}>{words.map((w, i) => { const on = p * 1.25 * words.length > i; return <span key={i} aria-hidden="true" className="mr-[0.25em] inline-block transition-all duration-500" style={{ opacity: on ? 1 : 0.2, transform: on ? 'none' : 'translateY(6px)', color: on && i % 7 === 3 ? '#fdba74' : undefined }}>{w}</span> })}</p></Wrap>
    </section>
  )
}

const STEPS = [
  { i: ClipboardList, t: 'Cuénteles cómo trabajan', d: 'Responda preguntas sencillas, fase por fase, a su propio ritmo. Se guarda solo.', c: PCOL.PLA },
  { i: Target, t: 'Vea dónde está parado', d: 'Un diagnóstico visual con su avance y lo que falta para llegar a la meta.', c: PCOL.DES },
  { i: MessagesSquare, t: 'Pregunte lo que dude', d: 'Un asistente que conoce su fase responde con recomendaciones claras.', c: PCOL.CON },
  { i: Rocket, t: 'Avance con un plan', d: 'Cada brecha se vuelve una acción con responsable y fecha. Repita y compare.', c: PCOL.PRU },
]
function Journey() {
  const [ref, p] = useViewProgress<HTMLOListElement>()
  return (
    <ol ref={ref} className="relative mx-auto max-w-5xl">
      <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-1 -translate-x-1/2 rounded-full bg-slate-200 md:left-1/2" />
      <span aria-hidden="true" className="absolute left-6 top-6 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-brand via-coral to-emerald-500 transition-[height] duration-300 md:left-1/2" style={{ height: `calc(${Math.min(1, p * 1.15)} * (100% - 3rem))` }} />
      {STEPS.map((s, i) => { const on = p * 1.15 > i / STEPS.length + 0.04; const I = s.i; return (
        <li key={s.t} className={cn('relative mb-14 grid pl-16 last:mb-0 md:grid-cols-2 md:pl-0', i % 2 ? 'md:[&>div]:col-start-2 md:[&>div]:pl-16' : 'md:[&>div]:pr-16 md:[&>div]:text-right')}>
          <span className="absolute left-6 top-6 z-10 grid size-14 -translate-x-1/2 place-items-center rounded-full border-4 border-white text-white transition duration-500 md:left-1/2" style={{ background: on ? s.c.c : '#cbd5e1', transform: `translateX(-50%) scale(${on ? 1 : .8})`, boxShadow: on ? `0 0 0 6px ${s.c.c}22` : 'none' }}><I size={22} /></span>
          <Reveal><Tilt max={4}><div className="edge-strong rounded-[1.75rem] bg-white p-7"><p className="font-mono text-xs font-semibold" style={{ color: s.c.d }}>PASO 0{i + 1}</p><h3 className="mt-2 text-2xl">{s.t}</h3><p className="mt-3 text-[15px] leading-relaxed text-slate-600">{s.d}</p></div></Tilt></Reveal>
        </li>) })}
    </ol>
  )
}

export function Home() {
  usePageMeta('Asesoramiento DevOps para Empresas Muy Pequeñas', 'Caracterice su proceso, entienda sus brechas y avance con un plan y un asistente que conoce su fase. Plan gratuito disponible.')
  const hero = ['DevOps', 'a', 'la', 'medida', 'de', 'equipos', 'pequeños.']
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div aria-hidden="true" className="anim-aurora absolute -right-40 top-0 size-[560px] rounded-full bg-violet-200/60 blur-3xl" /><div aria-hidden="true" className="anim-aurora absolute -left-40 top-64 size-[420px] rounded-full bg-orange-200/50 blur-3xl" style={{ animationDelay: '-7s' }} />
        <Wrap className="relative grid items-center gap-10 pb-24 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <div className="anim-up"><Badge tone="coral" mono className="!px-4 !py-1.5"><span className="anim-pulse-ring size-1.5 rounded-full bg-coral" />Plan gratuito disponible</Badge></div>
            <h1 className="font-display mt-7 text-[2.75rem] leading-[1.02] sm:text-7xl" aria-label={hero.join(' ')}>{hero.map((w, i) => <span key={i} aria-hidden="true" className={cn('anim-up mr-[0.22em] inline-block', i > 4 && 'text-gradient')} style={{ animationDelay: `${i * 90}ms` }}>{w}</span>)}</h1>
            <p className="anim-up mt-7 max-w-xl text-lg leading-relaxed text-slate-600" style={{ animationDelay: '700ms' }}>Descubra en qué punto está su proceso, qué mejorar primero y cómo hacerlo, sin consultores caros ni manuales de cien páginas.</p>
            <div className="anim-up mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: '800ms' }}>
              <Magnetic><Button to="/register" size="lg" iconRight={<ArrowRight size={18} />}>Hacer mi diagnóstico</Button></Magnetic>
              <Button to="/como-funciona" size="lg" variant="secondary">Ver cómo funciona</Button>
            </div>
            <p className="anim-up mt-6 flex items-center gap-2 text-sm text-slate-600" style={{ animationDelay: '900ms' }}><Check size={16} className="text-emerald-600" />Sin tarjeta · Por fases, a su ritmo</p>
          </div>
          <div className="anim-pop" style={{ animationDelay: '300ms' }}><DevOpsLoop /></div>
        </Wrap>
      </section>

      <section className="overflow-hidden border-y-2 border-slate-200 bg-white py-5" aria-hidden="true">
        <div className="anim-marquee flex w-max gap-4">{[...PHASES, ...PHASES, ...PHASES, ...PHASES].map((p, i) => <span key={i} className="flex items-center gap-3 rounded-full border-2 px-6 py-2.5 text-sm font-semibold" style={{ borderColor: PCOL[p.id].c + '55', background: PCOL[p.id].t, color: PCOL[p.id].d }}><span className="font-mono text-[11px] opacity-70">{p.id}</span>{p.name}</span>)}</div>
      </section>

      <section className="py-28"><Wrap><Head center eyebrow="El recorrido" title={<>De la duda a un plan, <span className="text-gradient">en cuatro pasos.</span></>} /><Journey /></Wrap></section>
      <Statement />
      <section className="py-28"><Wrap><Head eyebrow="Pruébelo ahora" title="Así se siente una pregunta del diagnóstico." text="Elija una fase, responda y vea cómo puntúa. El instrumento completo tiene 120 preguntas. Sin registro." /><Reveal><MiniDemo /></Reveal></Wrap></section>
      <section id="planes" className="bg-alabaster py-28"><Wrap><Head center eyebrow="Planes" title={<>Gratis para empezar. <span className="text-gradient">Con IA cuando quiera más.</span></>} text="Un plan sin IA para ordenar su proceso y uno Pro con agentes que lo acompañan. Para equipos grandes, Enterprise." /><Plans /></Wrap></section>
      <section className="py-24"><Wrap><Reveal><div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-8 py-20 text-center text-white sm:px-16">
        <div aria-hidden="true" className="anim-aurora absolute -left-20 -top-20 size-80 rounded-full bg-brand/50 blur-3xl" /><div aria-hidden="true" className="anim-aurora absolute -bottom-24 -right-16 size-80 rounded-full bg-coral/30 blur-3xl" style={{ animationDelay: '-6s' }} />
        <div className="relative mx-auto max-w-2xl"><Sparkles className="anim-float mx-auto text-orange-300" /><h2 className="mt-6 text-3xl sm:text-5xl sm:leading-[1.05]">Su primer diagnóstico está a una sesión.</h2><p className="mt-5 text-slate-300">Cree su cuenta, registre su equipo y vea su punto de partida hoy.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4"><Magnetic><Button to="/register" size="lg" className="!bg-white !text-ink hover:!bg-orange-100">Crear cuenta gratis</Button></Magnetic><Button to="/planes" size="lg" variant="ghost" className="!text-white hover:!bg-white/10">Ver planes</Button></div></div></div></Reveal></Wrap></section>
    </>
  )
}

/* ───────────── Contacto ───────────── */
const CHANNELS = [
  { id: 'Duda general', i: Lightbulb, c: PCOL.PLA, t: 'Tengo una duda', d: 'Sobre el diagnóstico o los planes.' },
  { id: 'Soporte técnico', i: Headphones, c: PCOL.COD, t: 'Necesito ayuda', d: 'Algo no funciona como esperaba.' },
  { id: 'Alianzas y Enterprise', i: Handshake, c: PCOL.DES, t: 'Quiero hablar de equipo', d: 'Organizaciones grandes o alianzas.' },
]
export function Contact() {
  usePageMeta('Contacto', 'Escríbanos para resolver dudas, recibir ayuda o hablar del plan Enterprise.')
  const { toast } = useUI()
  const [ch, setCh] = useState(CHANNELS[0])
  const [f, setF] = useState({ name: '', email: '', msg: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!f.name.trim()) er.name = 'Este campo es obligatorio.'
    if (!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(f.email)) er.email = 'Ingrese una dirección de correo electrónico válida.'
    if (f.msg.trim().length < 10) er.msg = 'Cuéntenos un poco más (mínimo 10 caracteres).'
    setErr(er)
    if (Object.keys(er).length) { toast('error', 'Revise el formulario', 'Hay campos que necesitan su atención.'); return }
    setBusy(true)
    setTimeout(() => { setBusy(false); setSent(true); setF({ name: '', email: '', msg: '' }); toast('success', 'Mensaje enviado', 'Gracias por escribirnos. Responderemos a su correo.') }, 1200)
  }
  return (
    <section className="relative overflow-hidden py-20">
      <div aria-hidden="true" className="anim-aurora absolute -right-32 top-0 size-[460px] rounded-full blur-3xl transition-colors duration-700" style={{ background: ch.c.c + '33' }} />
      <Wrap className="relative"><div className="anim-up max-w-2xl"><Eyebrow>Contacto</Eyebrow><h1 className="font-display text-4xl leading-[1.05] sm:text-6xl">Hablemos de <span className="text-gradient">su proceso.</span></h1><p className="mt-6 text-lg text-slate-600">Elija el motivo y cuéntenos. Respondemos con una persona, no con un formulario automático.</p></div>
        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
          <div role="radiogroup" aria-label="Motivo de contacto" className="space-y-4">{CHANNELS.map((c, i) => { const on = ch.id === c.id; const I = c.i; return (
            <button key={c.id} role="radio" aria-checked={on} onClick={() => { setCh(c); setSent(false) }} style={{ animationDelay: `${i * 90}ms`, borderColor: on ? c.c.c : undefined, background: on ? c.c.t : undefined }} className={cn('anim-up group flex w-full items-center gap-5 rounded-[1.75rem] border-2 p-6 text-left transition duration-300 ease-out-expo hover:-translate-y-1', on ? 'shadow-lift' : 'border-slate-300 bg-white hover:border-slate-400')}>
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-white transition duration-500 group-hover:rotate-6 group-hover:scale-110" style={{ background: c.c.c }}><I size={24} /></span>
              <span className="flex-1"><span className="block text-lg font-semibold">{c.t}</span><span className="text-sm text-slate-600">{c.d}</span></span>
              <span className="grid size-7 place-items-center rounded-full border-2 transition" style={{ borderColor: on ? c.c.c : '#cbd5e1', background: on ? c.c.c : 'transparent' }}>{on && <Check size={15} className="text-white" />}</span></button>) })}</div>
          <Card className="!border-2 !p-8 sm:!p-10">
            {sent ? <div className="anim-pop py-10 text-center"><MailCheck className="mx-auto text-emerald-600" size={44} /><h2 className="mt-5 text-2xl">¡Mensaje en camino!</h2><p className="mx-auto mt-2 max-w-xs text-slate-600">Le responderemos al correo que dejó. Mientras tanto, explore cómo funciona.</p><Button to="/como-funciona" variant="secondary" className="mt-6">Ver cómo funciona</Button></div> : (
              <form onSubmit={submit} noValidate className="space-y-5"><p className="flex items-center gap-2 text-sm font-semibold" style={{ color: ch.c.d }}><ch.i size={16} />{ch.t}</p>
                <div className="grid gap-5 sm:grid-cols-2"><Input label="Nombre" required value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /><Input label="Correo electrónico" required type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
                <TextArea label="Mensaje" required value={f.msg} error={err.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} tip="Incluya la página o fase donde ocurrió, si aplica." />
                <Button type="submit" loading={busy} size="lg" className="w-full" icon={<Send size={17} />}>Enviar mensaje</Button></form>)}
          </Card></div></Wrap>
    </section>
  )
}

/* ───────────── Invitación ───────────── */
export function Invite() {
  usePageMeta('Aceptar invitación', 'Únase a la organización que lo invitó.', true)
  const { path, navigate } = useRouter()
  const { db, acceptInvite, setSession } = useStore()
  const { toast } = useUI()
  const id = path.split('/')[2]
  const org = Object.values(db.orgs).find((o) => o.members.some((m) => m.id === id))
  const m = org?.members.find((x) => x.id === id)
  const [name, setName] = useState(m?.name ?? '')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  if (!org || !m || m.status !== 'pendiente') return <AuthLayout title="Invitación no disponible" subtitle="El enlace expiró o ya fue utilizado." aside={<h2 className="text-4xl leading-tight">Parece que este enlace ya no sirve.</h2>}><Button to="/login" size="lg" className="w-full">Ir a iniciar sesión</Button></AuthLayout>
  const go = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 4) { setErr('Use al menos 4 caracteres.'); return }
    if (!(pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw))) { setErr('Mínimo 8 caracteres con mayúscula, minúscula, número y carácter especial.'); return }
    const u = acceptInvite(id, name.trim(), pw); if (!u) return
    setSession(u.email); toast('auth', 'Bienvenido(a) al equipo', `Ya forma parte de ${org.name}.`); navigate('/app/dashboard')
  }
  return (
    <AuthLayout title="Únase a su equipo" subtitle={`${org.name} le invitó como colaborador.`} aside={<><p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange-300">Invitación</p><h2 className="mt-5 text-4xl leading-[1.1]">Su equipo ya está avanzando. Súmese.</h2><p className="mt-5 text-slate-300">Verá solo las fases que le habilitaron: {m.phases.map((p) => PHASES.find((x) => x.id === p)!.name).join(', ')}.</p></>}>
      <form onSubmit={go} noValidate className="space-y-5"><Input label="Correo" value={m.email} disabled /><Input label="Su nombre" value={name} onChange={(e) => setName(e.target.value)} /><PasswordInput label="Cree una contraseña" value={pw} onChange={(e) => setPw(e.target.value)} error={err} /><Button type="submit" size="lg" className="w-full">Aceptar invitación</Button></form>
    </AuthLayout>
  )
}

/* ───────────── Legal y utilitarias ───────────── */
export function License() {
  usePageMeta('Licencia privada', 'Términos de la licencia privada de EMA DevOps: uso restringido, propiedad intelectual y limitaciones.')
  const secs: [string, string][] = [
    ['1. Titularidad', 'EMA DevOps, su código, diseño, instrumento de caracterización y contenidos son propiedad de sus titulares y se distribuyen bajo licencia privada. Todos los derechos reservados.'],
    ['2. Uso permitido', 'El acceso se concede a personas autorizadas por el equipo del proyecto, únicamente para evaluar y mejorar los procesos de su propia organización.'],
    ['3. Restricciones', 'No se permite copiar, modificar, redistribuir, sublicenciar, descompilar ni ofrecer el sistema o sus contenidos a terceros sin autorización escrita.'],
    ['4. Contenido de terceros', 'Las normas y publicaciones referenciadas pertenecen a sus respectivos autores y organismos. Se citan con fines académicos.'],
    ['5. Sin certificación ni garantía', 'Las recomendaciones son orientativas. El sistema no certifica cumplimiento de normas y se ofrece “tal cual”, sin garantías de resultado.'],
    ['6. Consultas', 'Para solicitar permisos adicionales, utilice la página de contacto.'],
  ]
  return (
    <section className="py-20"><Wrap className="max-w-3xl">
      <div className="anim-up"><span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><FileLock2 /></span><h1 className="font-display mt-6 text-4xl sm:text-5xl">Licencia privada</h1><p className="mt-4 font-mono text-xs uppercase tracking-widest text-slate-500">Versión 1.0 · 2026</p></div>
      <div className="mt-12 space-y-4">{secs.map(([t, d], i) => <Reveal key={t} delay={i * 40}><Card hover><h2 className="text-lg">{t}</h2><p className="mt-2 text-[15px] leading-relaxed text-slate-600">{d}</p></Card></Reveal>)}</div>
      <p className="mt-10 text-sm text-slate-600">¿Dudas? <Link to="/contacto" className="font-semibold text-brand underline-offset-4 hover:underline">Escríbanos</Link>.</p>
    </Wrap></section>
  )
}
export function SiteMap() {
  usePageMeta('Mapa del sitio', 'Todas las páginas de EMA DevOps organizadas por sección.')
  const groups: [string, [string, string][]][] = [
    ['Sitio público', [['Inicio', '/'], ['Sobre nosotros', '/about'], ['Cómo funciona', '/como-funciona'], ['Contacto', '/contacto'], ['Planes y precios', '/planes'], ['Licencia privada', '/licencia']]],
    ['Acceso', [['Iniciar sesión', '/login'], ['Crear cuenta', '/register'], ['Recuperar contraseña', '/forgot-password']]],
    ['Aplicación de la organización', [['Panel', '/app/dashboard'], ['Caracterización', '/app/caracterizacion'], ['Diagnóstico', '/app/diagnostico'], ['Asesoramiento', '/app/asesoramiento'], ['Plan de mejora', '/app/plan-mejora'], ['Stack tecnológico', '/app/stack'], ['Historial', '/app/historial'], ['Organización y equipo', '/app/organizacion'], ['Mi perfil', '/app/perfil']]],
    ['Administración del sistema', [['Panel del sistema', '/admin/panel'], ['Usuarios activos', '/admin/usuarios'], ['Documentos RAG', '/admin/conocimiento'], ['Recuperación RAG', '/admin/rag']]],
  ]
  return (
    <section className="py-20"><Wrap>
      <div className="anim-up mb-14 max-w-2xl"><Eyebrow>Mapa del sitio</Eyebrow><h1 className="font-display text-4xl sm:text-5xl">Todo en un solo lugar.</h1></div>
      <div className="grid gap-5 md:grid-cols-2">{groups.map(([g, ls], i) => (
        <Reveal key={g} delay={i * 70}><Card className="h-full"><h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">{g}</h2>
          <ul className="mt-5 grid gap-1 sm:grid-cols-2">{ls.map(([l, to]) => <li key={to}><Link to={to} className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition hover:bg-brand-soft hover:text-brand-deep">{l}<ArrowRight size={14} className="-translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" /></Link></li>)}</ul></Card></Reveal>))}</div>
    </Wrap></section>
  )
}
export function NotFound() {
  usePageMeta('Página no encontrada', 'La página que busca no existe o fue movida.', true)
  return (
    <section className="grid min-h-[70vh] place-items-center px-5 py-20"><div className="anim-up text-center">
      <p className="text-gradient font-mono text-8xl font-semibold">404</p><SearchX className="anim-float mx-auto mt-6 text-slate-500" size={40} />
      <h1 className="mt-6 text-3xl">No encontramos esa página</h1><p className="mx-auto mt-3 max-w-sm text-slate-600">Es posible que el enlace haya cambiado. Vuelva al inicio o consulte el mapa del sitio.</p>
      <div className="mt-8 flex justify-center gap-3"><Button to="/">Ir al inicio</Button><Button to="/mapa-del-sitio" variant="secondary">Mapa del sitio</Button></div></div></section>
  )
}
export function Unauthorized() {
  const { role } = useStore()
  usePageMeta('Acceso no autorizado', 'Su rol no tiene permiso para ver esta página.', true)
  return (
    <div className="grid min-h-[50vh] place-items-center"><div className="anim-up text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-red-50 text-red-600"><Lock size={28} /></span>
      <h1 className="mt-6 text-3xl">Esta sección no es para su rol</h1><p className="mx-auto mt-3 max-w-sm text-slate-600">Su cuenta tiene permisos de {role === 'sysadmin' ? 'administración del sistema' : role === 'colaborador' ? 'colaborador' : 'administración de organización'}. Si cree que es un error, pida a un administrador que revise su rol.</p>
      <Button to={role === 'sysadmin' ? '/admin/panel' : '/app/dashboard'} className="mt-8">Volver a mi panel</Button></div></div>
  )
}
export { Rocket, ShieldAlert, Select }
