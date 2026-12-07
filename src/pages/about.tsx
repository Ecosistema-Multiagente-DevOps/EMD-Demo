import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Compass, GraduationCap, Heart, Layers, Rocket, Target, Users, Building2, ClipboardList, MessagesSquare, ListChecks } from 'lucide-react'
import { usePageMeta } from '@/routing/router'
import { PCOL, PHASES, SCALE } from '@/domain/data'
import { useStickyProgress, useWindowSize } from '@/utils/scroll'
import { Badge, Button, Magnetic, Reveal, cn } from '../components/ui'
import { Radar, Ring } from '../components/visuals'
import { Eyebrow, Head, Wrap } from './public'

const CHAPTERS = [
  { i: Compass, t: 'Por qué existimos', h: 'Mejorar no debería exigir un equipo de especialistas.', d: 'Los equipos pequeños construyen software valioso, pero casi nunca tienen tiempo para ordenar su proceso. Creamos una guía que va a su lado, paso a paso, para que mejorar sea una rutina y no un proyecto aparte.', c: PCOL.PLA, tags: ['Sin jerga', 'Paso a paso'] },
  { i: Users, t: 'A quién servimos', h: 'Empresas Muy Pequeñas, de hasta 25 personas.', d: 'Estudios, talleres de software, startups y equipos internos que quieren entregar mejor sin burocracia. Pensado para quien hace de desarrollo, operación y soporte a la vez.', c: PCOL.DES, tags: ['Hasta 25 personas', 'Equipos reales'] },
  { i: Rocket, t: 'Qué hacemos', h: 'Le mostramos dónde está y qué sigue.', d: 'Conocemos su forma de trabajar, le mostramos su avance en cada fase del ciclo y le acompañamos con un asistente que responde sus dudas. Todo termina en un plan con acciones concretas.', c: PCOL.CON, tags: ['Diagnóstico', 'Asistente', 'Plan'] },
  { i: Heart, t: 'Cómo pensamos', h: 'Gradual, honesto y respetuoso con sus datos.', d: 'Se mejora una fase a la vez. Decimos de dónde sale cada recomendación y no prometemos certificaciones. Cuidamos su información y diseñamos para que cualquier persona pueda usarlo.', c: PCOL.OPE, tags: ['Transparente', 'Accesible', 'Privado'] },
  { i: GraduationCap, t: 'Quién está detrás', h: 'Un proyecto de la Universidad del Valle.', d: 'Nace de una investigación académica sobre adopción de DevOps en entidades muy pequeñas, con referentes de ISO/IEC 29110. Es una herramienta de apoyo: no sustituye una auditoría.', c: PCOL.PRU, tags: ['Universidad del Valle', 'ISO/IEC 29110'] },
]
const STEP = 36

function Wheel() {
  const [ref, p] = useStickyProgress<HTMLDivElement>()
  const { w, h } = useWindowSize()
  const n = CHAPTERS.length
  const R = Math.min(h * 0.66, w * 0.34), cx = w * 0.3 - R, cy = h * 0.5
  const rot = p * (n - 1) * STEP
  const active = Math.round(p * (n - 1))
  const ch = CHAPTERS[active]
  return (
    <div ref={ref} style={{ height: `${n * 85}vh` }} className="relative hidden md:block">
      <div className="sticky top-0 h-screen overflow-hidden bg-ink text-white">
        <div aria-hidden="true" className="absolute inset-0 transition-colors duration-700" style={{ background: `radial-gradient(60% 70% at 78% 50%, ${ch.c.c}33, transparent 70%)` }} />
        <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-[0.06] invert" />
        {/* Rueda */}
        <div aria-hidden="true" className="absolute" style={{ left: cx - R, top: cy - R, width: R * 2, height: R * 2 }}>
          <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
            <circle r="98" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth=".4" />
            <circle r="84" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth=".4" strokeDasharray="1 2" style={{ transform: `rotate(${-rot * 0.6}deg)` }} />
            <g style={{ transform: `rotate(${-rot}deg)`, transition: 'transform .15s linear' }}>{Array.from({ length: 96 }, (_, i) => <line key={i} x1="0" y1="-98" x2="0" y2={i % 4 === 0 ? -94 : -96} stroke="rgba(255,255,255,.35)" strokeWidth=".35" transform={`rotate(${i * 3.75})`} />)}</g>
            <g style={{ transform: `rotate(${-rot * 1.4}deg)` }}>{PHASES.map((ph, i) => <circle key={ph.id} cx={Math.cos((i * Math.PI) / 4) * 70} cy={Math.sin((i * Math.PI) / 4) * 70} r="2.2" fill={PCOL[ph.id].c} />)}</g>
          </svg>
        </div>
        {/* Nodos */}
        {CHAPTERS.map((c, i) => {
          const ang = i * STEP - rot, rad = (ang * Math.PI) / 180
          const x = cx + R * Math.cos(rad), y = cy + R * Math.sin(rad)
          const d = Math.abs(ang), on = i === active, I = c.i
          return (
            <div key={c.t} className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-4" style={{ left: x, top: y, opacity: d > 90 ? 0 : 1 - d / 110, transition: 'opacity .2s' }}>
              <span className="grid place-items-center rounded-full border-2 transition-all duration-500" style={{ width: on ? 84 : 56, height: on ? 84 : 56, background: on ? c.c.c : 'rgba(255,255,255,.08)', borderColor: on ? '#fff' : 'rgba(255,255,255,.3)', boxShadow: on ? `0 0 0 10px ${c.c.c}33, 0 0 50px ${c.c.c}` : 'none' }}><I size={on ? 32 : 22} /></span>
              <span className={cn('font-mono text-xs uppercase tracking-widest transition', on ? 'text-white' : 'text-white/60')} style={{ marginLeft: on ? 10 : 0 }}>{on ? '' : c.t}</span>
            </div>
          )
        })}
        {/* Contenido */}
        <div className="absolute inset-y-0 right-0 flex items-center" style={{ left: w * 0.3 + 100 }}>
          <div key={active} className="anim-up max-w-xl pr-10 lg:pr-24">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: ch.c.c }}>Capítulo {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {ch.t}</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.08] lg:text-5xl">{ch.h}</h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-300">{ch.d}</p>
            <div className="mt-7 flex flex-wrap gap-2">{ch.tags.map((t) => <span key={t} className="rounded-full border-2 px-4 py-1.5 text-sm font-medium" style={{ borderColor: ch.c.c + '88', color: '#fff', background: ch.c.c + '22' }}>{t}</span>)}</div>
          </div>
        </div>
        {/* Progreso */}
        <div className="absolute right-8 top-1/2 flex -translate-y-1/2 flex-col gap-3" aria-hidden="true">{CHAPTERS.map((c, i) => <span key={c.t} className="w-1.5 rounded-full transition-all duration-500" style={{ height: i === active ? 40 : 10, background: i === active ? c.c.c : 'rgba(255,255,255,.25)' }} />)}</div>
        <p className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50" style={{ opacity: p < 0.04 ? 1 : 0, transition: 'opacity .4s' }}>Desplácese para girar ↓</p>
      </div>
    </div>
  )
}

function MobileChapters() {
  return (
    <div className="space-y-5 bg-ink px-5 py-16 text-white md:hidden">
      {CHAPTERS.map((c, i) => { const I = c.i; return (
        <Reveal key={c.t} delay={i * 40}><div className="rounded-[1.75rem] border-2 p-7" style={{ borderColor: c.c.c + '66', background: c.c.c + '14' }}>
          <span className="grid size-12 place-items-center rounded-2xl" style={{ background: c.c.c }}><I size={22} /></span>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-widest" style={{ color: c.c.c }}>{c.t}</p><h2 className="mt-2 text-2xl leading-tight">{c.h}</h2><p className="mt-3 text-sm leading-relaxed text-slate-300">{c.d}</p></div></Reveal>) })}
    </div>
  )
}

export function About() {
  usePageMeta('Sobre nosotros', 'Por qué existimos, a quién servimos y qué ofrecemos: un proyecto de la Universidad del Valle para equipos pequeños.')
  return (
    <>
      <section className="relative overflow-hidden py-28">
        <div aria-hidden="true" className="anim-aurora absolute -left-24 -top-24 size-[460px] rounded-full bg-violet-200/60 blur-3xl" />
        <Wrap className="relative text-center"><div className="anim-up mx-auto max-w-4xl"><Eyebrow>Sobre nosotros</Eyebrow>
          <h1 className="font-display text-5xl leading-[1.02] sm:text-7xl">Llevamos <span className="text-gradient">la mejora continua</span> a quienes menos tiempo tienen.</h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg text-slate-600">Sigamos el recorrido: baje y deje que la rueda le cuente quiénes somos.</p></div></Wrap>
      </section>
      <Wheel /><MobileChapters />
      <section className="py-28"><Wrap><Head center eyebrow="Lo que nos mueve" title={<>Cuatro promesas, <span className="text-gradient">sin letra pequeña.</span></>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[[Layers, 'Una fase a la vez', 'Sin presión por llegar a un nivel global.', PCOL.PLA], [Target, 'Metas medibles', 'Cada avance se ve en un gráfico.', PCOL.DES], [Heart, 'Lenguaje claro', 'Hablamos como su equipo, no como un manual.', PCOL.OPE], [Users, 'Para todo el equipo', 'Cada persona ve lo que le corresponde.', PCOL.CON]].map(([I, t, d, c], i) => { const Ic = I as typeof Layers, col = c as typeof PCOL.PLA; return (
          <Reveal key={t as string} delay={i * 90}><div className="edge-strong group h-full rounded-[1.75rem] bg-white p-7 transition duration-500 ease-out-expo hover:-translate-y-2" style={{ ['--c' as string]: col.c }}><span className="grid size-14 place-items-center rounded-2xl text-white transition duration-500 group-hover:rotate-12 group-hover:scale-110" style={{ background: col.c }}><Ic size={25} /></span><h3 className="mt-7 text-xl">{t as string}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{d as string}</p></div></Reveal>) })}</div></Wrap></section>
      <section className="pb-24"><Wrap><Reveal><div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#2e1065] to-ink p-12 text-center text-white sm:p-20"><div aria-hidden="true" className="anim-aurora absolute -right-10 -top-10 size-72 rounded-full bg-coral/30 blur-3xl" /><div className="relative"><h2 className="font-display text-3xl sm:text-5xl">Sea parte de los primeros equipos.</h2><p className="mx-auto mt-5 max-w-xl text-slate-300">Cree su cuenta gratuita y viva el recorrido completo.</p><div className="mt-9"><Magnetic><Button to="/register" size="lg" className="!bg-white !text-ink hover:!bg-orange-100" iconRight={<ArrowRight size={18} />}>Empezar ahora</Button></Magnetic></div></div></div></Reveal></Wrap></section>
    </>
  )
}

/* ───────────── Cómo funciona ───────────── */
const _S = { PLA: { pct: 72, level: 'Avanzado' }, COD: { pct: 58, level: 'Intermedio' }, CON: { pct: 44, level: 'Intermedio' }, PRU: { pct: 31, level: 'Básico' }, LIB: { pct: 62, level: 'Intermedio' }, DES: { pct: 38, level: 'Básico' }, OPE: { pct: 50, level: 'Intermedio' }, MON: { pct: 27, level: 'Básico' } } as const
const SAMPLE = Object.fromEntries(Object.entries(_S).map(([k, v]) => [k, { ...v, score: v.pct, max: 100 }])) as Record<string, { pct: number; level: 'Básico' | 'Intermedio' | 'Avanzado'; score: number; max: number }>
const HSTEPS = [
  { i: Building2, t: 'Cree su espacio', d: 'Regístrese, cree la organización de su empresa e invite a su equipo. Cada persona verá solo las fases que usted le habilite.', c: PCOL.PLA },
  { i: ClipboardList, t: 'Responda a su ritmo', d: 'Preguntas claras, agrupadas por fase y con ayuda en cada una. Puede pausar: sus respuestas se guardan solas.', c: PCOL.DES },
  { i: Target, t: 'Lea su diagnóstico', d: 'Vea su avance por fase, qué tan lejos está de la meta y cuáles son las prácticas con más oportunidad.', c: PCOL.COD },
  { i: MessagesSquare, t: 'Consulte al asistente', d: 'Un globo de ayuda en cada fase responde sus dudas con recomendaciones y fuentes. Sus chats quedan guardados.', c: PCOL.MON },
  { i: ListChecks, t: 'Avance y compare', d: 'Convierta cada brecha en una acción con responsable y fecha. Repita el diagnóstico y vea cuánto mejoró.', c: PCOL.PRU },
]
function Scene({ i }: { i: number }) {
  const c = HSTEPS[i].c
  return (
    <div key={i} className="anim-pop edge-strong w-full max-w-[460px] rounded-[2rem] bg-white p-7">
      <div className="mb-5 flex items-center justify-between"><span className="flex gap-1.5">{['#f87171', '#fbbf24', '#4ade80'].map((x) => <i key={x} className="size-2.5 rounded-full" style={{ background: x }} />)}</span><Badge mono tone="slate">Paso {i + 1}</Badge></div>
      {i === 0 && <div className="space-y-4"><div className="h-12 rounded-2xl border-2 border-slate-300 px-4 py-3 text-sm text-slate-700">Taller Andino Software</div><div className="flex -space-x-2">{['#7c3aed', '#ea580c', '#0891b2', '#16a34a'].map((x, k) => <span key={x} className="anim-pop grid size-11 place-items-center rounded-full border-4 border-white text-xs font-bold text-white" style={{ background: x, animationDelay: `${k * 150}ms` }}>{['CR', 'LO', 'JM', '+2'][k]}</span>)}</div><div className="flex flex-wrap gap-2">{PHASES.map((p, k) => <span key={p.id} className="anim-pop rounded-full px-3 py-1 text-xs font-semibold" style={{ background: PCOL[p.id].t, color: PCOL[p.id].d, animationDelay: `${k * 70}ms` }}>{p.name}</span>)}</div></div>}
      {i === 1 && <div><p className="font-semibold leading-snug">¿Los cambios se revisan por otra persona antes de integrarse?</p><div className="mt-5 grid grid-cols-5 gap-2">{SCALE.map((s) => <span key={s.v} className={cn('rounded-xl border-2 py-3 text-center font-mono text-sm font-semibold transition', s.v === 4 ? 'scale-110 text-white' : 'border-slate-300 bg-slate-100')} style={s.v === 4 ? { background: c.c, borderColor: c.c, animation: 'pop .6s .4s both' } : undefined}>{s.v}</span>)}</div><div className="mt-5 h-2 rounded-full bg-slate-100"><div className="h-full w-2/5 origin-left rounded-full" style={{ background: c.c, animation: 'grow-x 1.2s both' }} /></div><p className="mt-2 font-mono text-[11px] text-slate-500">47 de 120 respondidas</p></div>}
      {i === 2 && <Radar scores={SAMPLE as never} size={320} />}
      {i === 3 && <div className="space-y-3 text-sm"><p className="anim-up ml-auto w-fit max-w-[80%] rounded-3xl rounded-br-lg bg-ink px-4 py-3 text-white">¿Cómo empiezo con las pruebas?</p><p className="anim-up w-fit max-w-[88%] rounded-3xl rounded-tl-lg border-2 border-slate-200 bg-alabaster px-4 py-3 text-slate-700" style={{ animationDelay: '500ms' }}>Empiece por las reglas de negocio críticas y ejecútelas en cada cambio.</p><div className="flex gap-2" style={{ animation: 'fade-up .5s 1s both' }}><span className="rounded-full border-2 border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">Guía metodológica</span></div></div>}
      {i === 4 && <div className="flex items-center gap-6"><Ring pct={64} size={120} /><ul className="flex-1 space-y-2.5 text-sm">{[['Revisión de código', 'hecha', '#16a34a'], ['Integración continua', 'en curso', '#2563eb'], ['Plan de reversa', 'pendiente', '#94a3b8']].map(([t, s, k], x) => <li key={t} className="anim-up flex items-center justify-between gap-2 rounded-xl bg-alabaster px-3 py-2" style={{ animationDelay: `${x * 140}ms` }}>{t}<i className="size-2.5 rounded-full" style={{ background: k }} title={s} /></li>)}</ul></div>}
    </div>
  )
}

export function HowItWorks() {
  usePageMeta('Cómo funciona', 'Del registro al plan de mejora en cinco pasos: espacio, caracterización, diagnóstico, asistente y seguimiento.')
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: '-45% 0px -45% 0px' })
    refs.current.forEach((r) => r && io.observe(r)); return () => io.disconnect()
  }, [])
  const faq = [['¿Cuánto tarda el diagnóstico?', 'Son 120 preguntas en ocho fases. Puede hacerlo por partes, una fase por sesión: todo se guarda automáticamente.'], ['¿Tengo que evaluar todas las fases?', 'No. Elija las que quiera. Cada fase se mide por separado.'], ['¿Pueden equivocarse las recomendaciones?', 'Pueden. Por eso cada una muestra de dónde sale y usted puede valorarla.'], ['¿Qué ve cada persona del equipo?', 'Su administrador decide qué fases ve cada colaborador. Nadie ve más de lo necesario.']]
  return (
    <>
      <section className="relative overflow-hidden bg-alabaster py-24"><div aria-hidden="true" className="anim-aurora absolute -right-20 top-0 size-96 rounded-full bg-orange-200/60 blur-3xl" /><Wrap className="relative"><div className="anim-up max-w-3xl"><Eyebrow>Cómo funciona</Eyebrow><h1 className="font-display text-5xl leading-[1.02] sm:text-7xl">Cinco pasos. <span className="text-gradient">Cero complicaciones.</span></h1><p className="mt-7 text-lg text-slate-600">Así pasa de «no sé por dónde empezar» a un plan con responsables y fechas.</p></div></Wrap></section>
      <section className="py-24"><Wrap className="grid gap-12 lg:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden lg:block"><div className="sticky top-32 flex min-h-[70vh] items-center justify-center">
          <div aria-hidden="true" className="anim-orbit absolute size-[420px] rounded-full border-2 border-dashed border-slate-300" /><div aria-hidden="true" className="absolute size-[300px] rounded-full blur-3xl transition-colors duration-700" style={{ background: HSTEPS[active].c.c + '44' }} /><Scene i={active} /></div></div>
        <ol className="space-y-6">{HSTEPS.map((s, i) => { const I = s.i; const on = i === active; return (
          <li key={s.t} ref={(el) => { refs.current[i] = el }} data-i={i} className="flex min-h-[44vh] items-center"><div className={cn('w-full rounded-[2rem] border-2 p-8 transition duration-500 ease-out-expo', on ? 'bg-white shadow-lift' : 'border-slate-200 bg-white/60 opacity-60')} style={{ borderColor: on ? s.c.c : undefined }}>
            <div className="flex items-center gap-4"><span className="grid size-14 place-items-center rounded-2xl text-white transition duration-500" style={{ background: s.c.c, transform: on ? 'rotate(-6deg) scale(1.1)' : 'none' }}><I size={24} /></span><p className="font-mono text-xs font-semibold" style={{ color: s.c.d }}>PASO 0{i + 1}</p></div>
            <h2 className="mt-6 text-3xl">{s.t}</h2><p className="mt-3 text-[15px] leading-relaxed text-slate-600">{s.d}</p>
            <div className="mt-6 lg:hidden"><Scene i={i} /></div></div></li>) })}</ol>
      </Wrap></section>
      <section className="bg-alabaster py-24"><Wrap><Head center eyebrow="Para cada rol" title="Cada persona ve lo que necesita." />
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">{[[PCOL.PLA, 'Administración de la organización', ['Crea la organización e invita al equipo', 'Decide qué fases ve cada persona', 'Define herramientas y gestiona el plan', 'Ve todo el diagnóstico']], [PCOL.DES, 'Colaboración', ['Responde las fases que le asignaron', 'Consulta al asistente de su fase', 'Propone y vota herramientas', 'Avanza en las acciones de su plan']]].map(([c, t, l], i) => { const col = c as typeof PCOL.PLA; return (
          <Reveal key={t as string} delay={i * 100}><div className="edge-strong h-full rounded-[2rem] bg-white p-8" style={{ borderTop: `6px solid ${col.c}` }}><h3 className="text-xl" style={{ color: col.d }}>{t as string}</h3><ul className="mt-5 space-y-3 text-sm text-slate-700">{(l as string[]).map((x) => <li key={x} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: col.c }} />{x}</li>)}</ul></div></Reveal>) })}</div></Wrap></section>
      <section className="py-24"><Wrap className="max-w-3xl"><Head eyebrow="Preguntas frecuentes" title="Antes de empezar." /><div className="space-y-3">{faq.map(([q, a]) => (
        <details key={q} className="edge group rounded-3xl bg-white p-6 transition open:shadow-float"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">{q}<span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-lg transition duration-300 group-open:rotate-45 group-open:bg-brand group-open:text-white">+</span></summary><p className="mt-4 text-sm leading-relaxed text-slate-600">{a}</p></details>))}</div>
        <div className="mt-14 text-center"><Magnetic><Button to="/register" size="lg" iconRight={<ArrowRight size={18} />}>Crear mi cuenta gratis</Button></Magnetic></div></Wrap></section>
    </>
  )
}
