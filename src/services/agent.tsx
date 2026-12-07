import { useEffect, useRef, useState } from 'react'
import { BookOpenText, Check, Copy, History, Maximize2, MessageCircle, Minimize2, Plus, Send, Sparkles, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { AGENTS, PCOL, PHASES, phaseOf, practiceScore, questionById, type PhaseId, type Question } from '@/domain/data'
import { latestAnswers, uid, useStore, type Chat, type Msg } from '@/store'
import { Tip, cn, fmtDate, useUI } from '@/components/ui'

export const SOURCES = [
  { doc: 'Guía metodológica DevOps para EMP v2', frag: 'Cada práctica se adopta de forma gradual: primero se define, luego se automatiza y por último se mide.' },
  { doc: 'ISO/IEC TR 29110-5-6-3:2019 (resumen)', frag: 'Las entidades muy pequeñas se benefician de procesos ligeros con evidencia mínima y revisión periódica.' },
  { doc: 'Prácticas de entrega continua en entidades pequeñas', frag: 'Un pipeline mínimo con construcción y pruebas automáticas reduce el tiempo de retroalimentación de días a minutos.' },
]
const OUT = /(clima|fútbol|futbol|receta|película|pelicula|chiste|horóscopo|horoscopo|bitcoin|política|politica)/i

export function useAgent() {
  const { updateMe, org, draft, user, logActivity } = useStore()
  const { toast } = useUI()
  const [stage, setStage] = useState<Record<string, number>>({})
  const patch = (id: string, fn: (c: Chat) => Chat) => updateMe((d) => ({ ...d, chats: d.chats.map((c) => (c.id === id ? fn(c) : c)) }))

  const weakest = (p: PhaseId): Question => {
    const prs = phaseOf(p).practices
    const a = { ...latestAnswers(org?.assessments ?? []).answers, ...draft.answers }
    const scored = prs.filter((pr) => pr.qids.some((id) => a[id] !== undefined))
    if (!scored.length) return questionById(prs[0].id)
    const r = (pr: (typeof prs)[number]) => { const x = practiceScore(pr, a); return x.score / x.max }
    return questionById([...scored].sort((x, y) => r(x) - r(y))[0].id)
  }
  const welcome = (phase: PhaseId): Msg => {
    const ph = phaseOf(phase), ag = AGENTS[ph.agent], w = weakest(phase)
    return { id: uid(), role: 'agent', agent: ph.agent, text: `Hola${user ? ', ' + user.name.split(' ')[0] : ''}. Soy el ${ag.name} y hoy acompaño su fase de ${ph.name}. La práctica con más oportunidad es «${w.practice}». Pregúnteme lo que necesite: cómo empezar, qué herramienta elegir o qué significa una pregunta.` }
  }
  const newChat = (phase: PhaseId, name?: string, floating = false) => {
    const c: Chat = { id: uid(), name: name ?? `Consulta de ${phaseOf(phase).name} · ${new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}`, phase, updated: new Date().toISOString(), floating, messages: [welcome(phase)] }
    updateMe((d) => ({ ...d, chats: [c, ...d.chats] }))
    return c.id
  }
  const send = (chat: Chat, text: string, question?: Question) => {
    const t = text.trim(); if (!t || (stage[chat.id] ?? -1) >= 0) return
    patch(chat.id, (c) => ({ ...c, messages: [...c.messages, { id: uid(), role: 'user', text: t }], updated: new Date().toISOString() }))
    const ph = phaseOf(chat.phase)
    const set = (n: number) => setStage((s) => ({ ...s, [chat.id]: n }))
    if (OUT.test(t)) {
      toast('info', 'Consulta fuera de alcance', 'Los agentes solo atienden temas de buenas prácticas DevOps.')
      set(0); setTimeout(() => { set(-1); patch(chat.id, (c) => ({ ...c, messages: [...c.messages, { id: uid(), role: 'agent', agent: ph.agent, text: `Esa consulta está fuera del alcance del proceso de asesoramiento. Puedo ayudarle con las prácticas de ${ph.name}, su plan de mejora o la elección de herramientas.` }] })) }, 700); return
    }
    set(0); setTimeout(() => set(1), 650); setTimeout(() => set(2), 1400)
    setTimeout(() => {
      const w = question ?? weakest(chat.phase), lo = t.toLowerCase()
      const lang = org?.ctx.lang ? ` Con su stack (${org.ctx.lang}) encaja bien.` : ''
      let body: string
      if (/unitari|test|prueba/.test(lo) && (chat.phase === 'PRU' || /unitari/.test(lo))) body = `Sobre pruebas unitarias: 1) elija un framework acorde a su lenguaje, 2) cubra primero las reglas de negocio críticas, 3) ejecútelas en cada integración y 4) fije una meta de cobertura que crezca poco a poco. Evite buscar el 100% desde el inicio.${lang}`
      else if (/explica|significa|pregunta/.test(lo)) body = `La pregunta «${w.practice}» busca saber si ${w.text.replace(/^¿/, '').replace(/\?$/, '').toLowerCase()}. ${w.tip}`
      else if (/herramienta|tool|stack|recomiend/.test(lo) && w.stack) body = `Para «${w.practice}» suelen usarse opciones como ${w.stack}. Elija la que su equipo ya conozca: la mejor herramienta es la que se adopta. Luego regístrela en Stack tecnológico para que el equipo vote o la adopte.${lang}`
      else if (/paso|cómo|como|empez|mejor/.test(lo)) body = `Le propongo tres pasos para «${w.practice}»: 1) acordar una definición simple con el equipo, 2) aplicarla en un proyecto piloto durante dos semanas, 3) medir el resultado y ajustar. ${w.tip}${lang}`
      else body = `En ${ph.name}, «${w.practice}» es su mayor oportunidad. ${w.tip}`
      const s = [SOURCES[chat.phase.charCodeAt(0) % 3], SOURCES[(chat.phase.charCodeAt(1) + 1) % 3]].filter((x, i, a) => a.findIndex((y) => y.doc === x.doc) === i)
      patch(chat.id, (c) => ({ ...c, updated: new Date().toISOString(), messages: [...c.messages, { id: uid(), role: 'agent', agent: ph.agent, text: body, sources: s }] })); set(-1)
      logActivity(`Consulta al ${AGENTS[ph.agent].name} sobre ${ph.name}`, 'chat')
    }, 2400)
  }
  return { stage, send, newChat, patch, weakest }
}

export function Thread({ chat, stage, compact }: { chat: Chat; stage: number; compact?: boolean }) {
  const { toast } = useUI()
  const { patch } = useAgent()
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [chat.messages.length, stage])
  const fb = (m: Msg, v: 'up' | 'down') => { patch(chat.id, (c) => ({ ...c, messages: c.messages.map((x) => (x.id === m.id ? { ...x, feedback: v } : x)) })); toast('success', v === 'up' ? 'Gracias por su valoración' : 'Valoración registrada', v === 'up' ? 'Nos ayuda a mejorar las respuestas.' : 'Revisaremos esta respuesta.') }
  return (
    <div className={cn('flex-1 space-y-4 overflow-y-auto no-scrollbar', compact ? 'px-4 py-4' : 'px-6 py-6')} role="log" aria-live="polite" aria-label="Mensajes">
      {chat.messages.map((m) => m.role === 'user' ? (
        <div key={m.id} className="anim-up flex justify-end"><p className="max-w-[82%] rounded-3xl rounded-br-lg bg-ink px-4 py-3 text-sm leading-relaxed text-white">{m.text}</p></div>
      ) : (
        <div key={m.id} className="anim-up flex gap-2.5"><span className="mt-1 grid size-8 shrink-0 place-items-center rounded-xl font-mono text-[10px] font-semibold text-white" style={{ background: AGENTS[m.agent!].color }}>{AGENTS[m.agent!].short}</span>
          <div className="min-w-0 max-w-[88%]"><p className="mb-1 text-xs font-semibold" style={{ color: AGENTS[m.agent!].color }}>{AGENTS[m.agent!].name}</p>
            <div className="rounded-3xl rounded-tl-lg border-2 border-slate-200 bg-alabaster px-4 py-3 text-sm leading-relaxed text-slate-700">{m.text}</div>
            {m.sources && <div className="mt-2 flex flex-wrap gap-1.5">{m.sources.map((s) => <Tip key={s.doc} text={`“${s.frag}”`}><button className="flex items-center gap-1.5 rounded-full border-2 border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-violet-300"><BookOpenText size={11} className="text-brand" />{s.doc.length > 28 ? s.doc.slice(0, 28) + '…' : s.doc}</button></Tip>)}</div>}
            {m.sources && <div className="mt-1.5 flex items-center gap-0.5">
              <Tip text="Útil"><button aria-pressed={m.feedback === 'up'} aria-label="Respuesta útil" onClick={() => fb(m, 'up')} className={cn('grid size-8 place-items-center rounded-full transition hover:bg-slate-100', m.feedback === 'up' ? 'text-emerald-600' : 'text-slate-400')}><ThumbsUp size={15} /></button></Tip>
              <Tip text="No me sirvió"><button aria-pressed={m.feedback === 'down'} aria-label="Respuesta no útil" onClick={() => fb(m, 'down')} className={cn('grid size-8 place-items-center rounded-full transition hover:bg-slate-100', m.feedback === 'down' ? 'text-red-600' : 'text-slate-400')}><ThumbsDown size={15} /></button></Tip>
              <Tip text="Copiar respuesta"><button aria-label="Copiar respuesta" onClick={() => { navigator.clipboard?.writeText(m.text); toast('success', 'Copiado', 'La respuesta está en su portapapeles.') }} className="grid size-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100"><Copy size={15} /></button></Tip></div>}</div></div>))}
      {stage >= 0 && (
        <div className="anim-up ml-10 rounded-3xl border-2 border-violet-200 bg-brand-soft/60 p-3.5" aria-live="polite"><ul className="space-y-1.5 text-[13px]">{['Entendiendo su consulta', 'Buscando en la base de conocimiento', 'Redactando la respuesta'].map((s, i) => <li key={s} className={cn('flex items-center gap-2.5 transition', i < stage ? 'text-emerald-700' : i === stage ? 'font-medium text-brand-deep' : 'text-slate-400')}>{i < stage ? <Check size={14} /> : i === stage ? <span className="flex gap-0.5">{[0, 1, 2].map((d) => <span key={d} className="size-1.5 rounded-full bg-brand" style={{ animation: 'blink 1s infinite', animationDelay: `${d * 160}ms` }} />)}</span> : <span className="size-3.5 rounded-full border-2 border-slate-300" />}{s}</li>)}</ul></div>)}
      <div ref={end} />
    </div>
  )
}

export function Composer({ onSend, busy, placeholder }: { onSend: (t: string) => void; busy: boolean; placeholder?: string }) {
  const [text, setText] = useState('')
  const go = () => { if (!text.trim() || busy) return; onSend(text); setText('') }
  return (
    <form onSubmit={(e) => { e.preventDefault(); go() }} className="flex items-end gap-2.5 border-t-2 border-slate-100 p-3.5">
      <label htmlFor="agent-msg" className="sr-only">Escriba su consulta</label>
      <textarea id="agent-msg" rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go() } }} placeholder={placeholder ?? 'Escriba su consulta…'} className="field max-h-28 min-h-11 flex-1 resize-none rounded-3xl px-4 py-2.5 text-sm placeholder:text-slate-400" />
      <Tip text={busy ? 'Espere la respuesta' : 'Enviar (Enter)'}><button type="submit" disabled={!text.trim() || busy} aria-label="Enviar" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_8px_18px_-8px_rgba(124,58,237,.8)] transition hover:-translate-y-0.5 hover:bg-indigo-vib active:scale-95 disabled:opacity-40 disabled:hover:translate-y-0"><Send size={17} /></button></Tip>
    </form>
  )
}

/** Globo flotante: conoce la fase actual y crea chats que luego aparecen en Asesoramiento. */
export function FloatingAgent({ phase, question }: { phase: PhaseId; question?: Question }) {
  const { me } = useStore()
  const eng = useAgent()
  const [open, setOpen] = useState(false)
  const [big, setBig] = useState(false)
  const [hist, setHist] = useState(false)
  const [id, setId] = useState('')
  const chat = me.chats.find((c) => c.id === id)
  const col = PCOL[phase], ph = phaseOf(phase), ag = AGENTS[ph.agent]
  const toggleOpen = () => { setOpen(true); if (!chat) setId(eng.newChat(phase, undefined, true)) }
  const mine = me.chats.filter((c) => c.phase === phase).slice(0, 6)
  const prompts = [`¿Cómo mejoro ${ph.name}?`, question ? `Explícame la pregunta ${question.id}` : '¿Qué herramientas me recomiendas?', '¿Por dónde empiezo?']
  const cp = chat ? phaseOf(chat.phase) : ph

  if (!open) return (
    <button onClick={toggleOpen} aria-label={`Abrir asistente de ${ph.name}`} className="group fixed bottom-6 right-6 z-[60] flex items-center gap-0 overflow-hidden rounded-full p-1.5 pr-1.5 text-white shadow-[0_18px_40px_-10px_rgba(15,23,42,.5)] transition duration-500 ease-out-expo hover:-translate-y-1 hover:pr-5" style={{ background: `linear-gradient(135deg, ${col.d}, ${col.c})`, animation: 'bubble-in .6s both' }}>
      <span className="relative grid size-14 place-items-center rounded-full bg-white/15"><MessageCircle size={26} className="transition group-hover:scale-110" /><span className="absolute right-1 top-1 size-3 rounded-full border-2 border-white bg-coral anim-pulse-ring" /></span>
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-500 group-hover:ml-3 group-hover:max-w-56 group-hover:opacity-100">¿Dudas en {ph.name}? Pregunte</span>
    </button>
  )
  return (
    <section aria-label="Asistente flotante" className={cn('edge-strong fixed bottom-6 right-4 z-[60] flex flex-col overflow-hidden rounded-[2rem] bg-white transition-all duration-500 ease-out-expo sm:right-6', big ? 'h-[min(88vh,700px)] w-[min(94vw,720px)]' : 'h-[min(78vh,560px)] w-[min(92vw,390px)]')} style={{ animation: 'bubble-in .5s both' }}>
      <header className="relative flex items-center justify-between gap-2 px-4 py-3.5 text-white" style={{ background: `linear-gradient(135deg, ${col.d}, ${col.c})` }}>
        <div aria-hidden="true" className="anim-aurora absolute -right-6 -top-10 size-32 rounded-full bg-white/20 blur-2xl" />
        <div className="relative flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/20 font-mono text-[11px] font-bold">{ag.short}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold leading-tight">{ag.name}</p><p className="flex items-center gap-1.5 text-[11px] text-white/85"><Sparkles size={11} />Fase actual: {ph.name}</p></div></div>
        <div className="relative flex shrink-0 gap-0.5">
          <Tip text="Nuevo chat" side="bottom"><button onClick={() => { setId(eng.newChat(phase, undefined, true)); setHist(false) }} aria-label="Nuevo chat" className="grid size-9 place-items-center rounded-full transition hover:bg-white/20"><Plus size={18} /></button></Tip>
          <Tip text="Mis chats de esta fase" side="bottom"><button onClick={() => setHist((h) => !h)} aria-label="Historial de chats" aria-expanded={hist} className="grid size-9 place-items-center rounded-full transition hover:bg-white/20"><History size={17} /></button></Tip>
          <Tip text={big ? 'Reducir' : 'Ampliar'} side="bottom"><button onClick={() => setBig(!big)} aria-label={big ? 'Reducir' : 'Ampliar'} className="grid size-9 place-items-center rounded-full transition hover:bg-white/20">{big ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button></Tip>
          <Tip text="Cerrar (se puede reabrir)" side="bottom"><button onClick={() => setOpen(false)} aria-label="Cerrar asistente" className="grid size-9 place-items-center rounded-full transition hover:rotate-90 hover:bg-white/20"><X size={18} /></button></Tip>
        </div>
      </header>
      {hist && (
        <div className="anim-up absolute inset-x-3 top-[68px] z-10 rounded-3xl bg-white p-2 shadow-[0_20px_50px_-12px_rgba(15,23,42,.4)] edge-strong">
          <p className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Chats de {ph.name}</p>
          {mine.map((c) => <button key={c.id} onClick={() => { setId(c.id); setHist(false) }} className={cn('flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition hover:bg-slate-100', c.id === id && 'bg-slate-100 font-semibold')}><span className="truncate">{c.name}</span><span className="shrink-0 font-mono text-[10px] text-slate-500">{fmtDate(c.updated)}</span></button>)}
          {mine.length === 0 && <p className="px-3 pb-3 text-sm text-slate-500">Aún no hay chats de esta fase.</p>}
        </div>)}
      {chat && chat.phase !== phase && (
        <div className="flex items-center justify-between gap-3 border-b-2 border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"><span>Ahora está en <strong>{ph.name}</strong>; este chat es de {cp.name}.</span><button onClick={() => setId(eng.newChat(phase, undefined, true))} className="shrink-0 rounded-full bg-amber-900 px-3 py-1 font-semibold text-white transition hover:bg-amber-950">Chat de {ph.name}</button></div>)}
      {chat ? <Thread chat={chat} stage={eng.stage[chat.id] ?? -1} compact /> : <div className="flex-1" />}
      {chat && (
        <div className="px-4 pb-1"><div className="flex flex-wrap gap-1.5">{prompts.map((p) => <button key={p} onClick={() => eng.send(chat, p, question)} className="rounded-full border-2 px-3 py-1 text-[12px] font-medium transition hover:-translate-y-0.5" style={{ borderColor: col.c + '55', color: col.d, background: col.t }}>{p}</button>)}</div></div>)}
      {chat && <Composer busy={(eng.stage[chat.id] ?? -1) >= 0} onSend={(t) => eng.send(chat, t, question)} placeholder={`Pregunte sobre ${ph.name}…`} />}
    </section>
  )
}
export { PHASES }
