import { useEffect, useMemo, useState } from 'react'
import { PCOL, PHASES, phaseOf, targetPct, type PhaseId, type PhaseScore } from '@/domain/data'
import type { Assessment, PlanItem } from '@/store'
import { cn, fmtDate } from './ui'

type Scores = Partial<Record<PhaseId, PhaseScore>>

export function Radar({ scores, prev, size = 380 }: { scores: Scores; prev?: Scores; size?: number }) {
  const c = size / 2, r = size / 2 - 52
  const pt = (i: number, pct: number) => {
    const a = (Math.PI * 2 * i) / PHASES.length - Math.PI / 2
    return [c + Math.cos(a) * r * (pct / 100), c + Math.sin(a) * r * (pct / 100)] as const
  }
  const poly = (s: Scores) => PHASES.map((p, i) => pt(i, s[p.id]?.pct ?? 0).join(',')).join(' ')
  const ring = (pct: number) => PHASES.map((_, i) => pt(i, pct).join(',')).join(' ')
  const goal = PHASES.map((p, i) => pt(i, targetPct(p.id)).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[420px]" role="img" aria-label={`Radar de adopción: ${PHASES.map((p) => `${p.name} ${scores[p.id]?.pct ?? 0} por ciento`).join(', ')}`}>
      {[25, 50, 75, 100].map((p) => <polygon key={p} points={ring(p)} fill="none" stroke="#cbd5e1" strokeWidth="1" />)}
      <polygon points={goal} fill="rgba(249,115,22,.05)" stroke="#f97316" strokeWidth="1.75" strokeDasharray="4 4" className="anim-flow" />
      {PHASES.map((p, i) => { const [x, y] = pt(i, 100); return <line key={p.id} x1={c} y1={c} x2={x} y2={y} stroke="#cbd5e1" /> })}
      {prev && <polygon points={poly(prev)} fill="rgba(148,163,184,.12)" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />}
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'pop .9s cubic-bezier(.16,1,.3,1) both' }}>
        <polygon points={poly(scores)} fill="rgba(124,58,237,.16)" stroke="#7c3aed" strokeWidth="2.5" strokeLinejoin="round" />
        {PHASES.map((p, i) => { const [x, y] = pt(i, scores[p.id]?.pct ?? 0); return <circle key={p.id} cx={x} cy={y} r="6" fill={PCOL[p.id].c} stroke="#fff" strokeWidth="2.5" /> })}
      </g>
      {PHASES.map((p, i) => { const [x, y] = pt(i, 123); return <text key={p.id} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="text-[11px] font-semibold" fill={PCOL[p.id].d}>{p.name}</text> })}
    </svg>
  )
}

export function Ring({ pct, size = 112, label, stroke = 9 }: { pct: number; size?: number; label?: string; stroke?: number }) {
  const r = size / 2 - stroke, len = 2 * Math.PI * r
  const [v, setV] = useState(0)
  useEffect(() => { const t = setTimeout(() => setV(pct), 80); return () => clearTimeout(t) }, [pct])
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Progreso'}: ${pct} por ciento`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ring)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 1.3s cubic-bezier(.16,1,.3,1)' }} />
        <defs><linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#f97316" /></linearGradient></defs>
      </svg>
      <span className="absolute font-mono font-semibold tabular-nums" style={{ fontSize: size / 5 }}>{pct}%</span>
    </div>
  )
}

/* ───────────── Bucle DevOps interactivo (hero) ───────────── */
const lemni = (t: number, a = 232) => { const d = 1 + Math.sin(t) ** 2; return [(a * Math.cos(t)) / d, (a * Math.sin(t) * Math.cos(t)) / d * 1.5] as const }
export function DevOpsLoop() {
  const [hover, setHover] = useState<number | null>(null)
  const [auto, setAuto] = useState(0)
  useEffect(() => { if (hover !== null) return; const i = setInterval(() => setAuto((a) => (a + 1) % 8), 2400); return () => clearInterval(i) }, [hover])
  const active = hover ?? auto
  const path = useMemo(() => Array.from({ length: 181 }, (_, i) => { const [x, y] = lemni((i / 180) * Math.PI * 2 + Math.PI / 2 + 0.0001); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }).join(' ') + 'Z', [])
  const nodes = PHASES.map((p, i) => { const [x, y] = lemni(Math.PI / 8 + i * (Math.PI / 4)); return { p, x, y, i } })
  const ph = PHASES[active], col = PCOL[ph.id]
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      <svg viewBox="-280 -150 560 300" className="w-full overflow-visible" role="img" aria-label="Ciclo infinito de las ocho fases DevOps">
        <defs>
          <linearGradient id="lp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7c3aed" /><stop offset="0.5" stopColor="#6366f1" /><stop offset="1" stopColor="#f97316" /></linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <path d={path} fill="none" stroke="url(#lp)" strokeWidth="18" opacity=".18" filter="url(#glow)" />
        <path d={path} fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
        <path d={path} fill="none" stroke="url(#lp)" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 14" className="anim-flow" />
        <path id="loopPath" d={path} fill="none" />
        <circle r="7" fill="#f97316" stroke="#fff" strokeWidth="3"><animateMotion dur="9s" repeatCount="indefinite"><mpath href="#loopPath" /></animateMotion></circle>
        {nodes.map(({ p, x, y, i }) => {
          const on = i === active, c = PCOL[p.id]
          return (
            <g key={p.id} transform={`translate(${x} ${y})`} tabIndex={0} role="button" aria-label={`${p.name}: ${p.blurb}`} className="cursor-pointer outline-none"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              <circle r={on ? 30 : 0} fill={c.c} opacity=".18" style={{ transition: 'r .4s cubic-bezier(.16,1,.3,1)' }} />
              <circle r={on ? 22 : 17} fill={on ? c.c : '#fff'} stroke={c.c} strokeWidth="3.5" style={{ transition: 'all .35s cubic-bezier(.16,1,.3,1)' }} />
              <text textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill={on ? '#fff' : c.d}>{p.id}</text>
            </g>
          )
        })}
        <text textAnchor="middle" y="-6" fontSize="12" className="font-mono" fill="#94a3b8" letterSpacing="3">CICLO</text>
        <text textAnchor="middle" y="14" fontSize="22" fontWeight="700" fill="#0f172a">∞</text>
      </svg>
      <div key={ph.id} className="anim-up edge mx-auto -mt-2 flex max-w-sm items-center gap-4 rounded-3xl bg-white p-4" aria-live="polite">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl font-mono text-xs font-bold text-white" style={{ background: col.c }}>{ph.id}</span>
        <div><p className="font-semibold leading-tight">{ph.name}</p><p className="mt-0.5 text-[13px] leading-snug text-slate-500">{ph.blurb}</p></div>
      </div>
    </div>
  )
}

/* ───────────── Gráficos del diagnóstico ───────────── */
export function GapBars({ scores, phases }: { scores: Scores; phases: PhaseId[] }) {
  return (
    <ul className="space-y-4">
      {phases.map((p, i) => {
        const s = scores[p]; if (!s) return null
        const c = PCOL[p], target = targetPct(p), gap = Math.max(0, target - s.pct)
        return (
          <li key={p}>
            <div className="mb-1.5 flex items-center justify-between text-sm"><span className="font-medium" style={{ color: c.d }}>{phaseOf(p).name}</span><span className="font-mono text-xs text-slate-500">{gap ? `faltan ${gap} pts para Avanzado` : 'nivel Avanzado'}</span></div>
            <div className="relative h-4 overflow-hidden rounded-full bg-slate-100">
              <div className="absolute inset-y-0 left-0 origin-left rounded-full" style={{ width: `${s.pct}%`, background: c.c, animation: `grow-x 1.1s ${i * 80}ms cubic-bezier(.16,1,.3,1) both` }} />
              {gap > 0 && <div className="absolute inset-y-0 rounded-r-full opacity-60" style={{ left: `${s.pct}%`, width: `${gap}%`, backgroundImage: `repeating-linear-gradient(45deg, ${c.c}55 0 5px, transparent 5px 10px)` }} />}
              <div className="absolute inset-y-0 w-0.5 bg-coral" style={{ left: `${target}%` }} />
            </div>
          </li>
        )
      })}
      <li className="flex items-center gap-4 pt-1 text-xs text-slate-500"><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-brand" />Adopción actual</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-4 rounded-sm" style={{ backgroundImage: 'repeating-linear-gradient(45deg,#7c3aed66 0 3px,transparent 3px 6px)' }} />Pendiente</span><span className="flex items-center gap-1.5"><i className="h-3 w-0.5 bg-coral" />Inicio de Avanzado</span></li>
    </ul>
  )
}

export function TrendChart({ list, phases }: { list: Assessment[]; phases: PhaseId[] }) {
  const [focus, setFocus] = useState<PhaseId | null>(null)
  const W = 560, H = 250, L = 38, B = 34, T = 14, R = 14
  const n = list.length
  const x = (i: number) => (n === 1 ? (W + L) / 2 : L + (i * (W - L - R)) / (n - 1))
  const y = (v: number) => T + (1 - v / 100) * (H - T - B)
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Evolución del porcentaje de adopción por fase en cada caracterización">
        {[0, 25, 50, 75, 100].map((g) => <g key={g}><line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="#e2e8f0" strokeDasharray={g === 0 ? '' : '3 4'} /><text x={L - 8} y={y(g)} textAnchor="end" dominantBaseline="middle" className="fill-slate-500 text-[10px]">{g}</text></g>)}
        {list.map((a, i) => <text key={a.id} x={x(i)} y={H - 10} textAnchor="middle" className="fill-slate-500 text-[10px]">{fmtDate(a.date).replace(/ de /g, ' ')}</text>)}
        {phases.map((p) => {
          const pts = list.map((a, i) => (a.scores[p] ? ([x(i), y(a.scores[p]!.pct)] as const) : null)).filter(Boolean) as (readonly [number, number])[]
          if (!pts.length) return null
          const dim = focus && focus !== p
          return (
            <g key={p} opacity={dim ? 0.12 : 1} style={{ transition: 'opacity .3s' }}>
              {pts.length > 1 && <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={PCOL[p].c} strokeWidth={focus === p ? 4 : 2.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="anim-draw" />}
              {pts.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={focus === p ? 5.5 : 4} fill="#fff" stroke={PCOL[p].c} strokeWidth="2.5" />)}
            </g>
          )
        })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Resaltar fase">
        {phases.map((p) => <button key={p} onMouseEnter={() => setFocus(p)} onMouseLeave={() => setFocus(null)} onFocus={() => setFocus(p)} onBlur={() => setFocus(null)} className="flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-semibold transition hover:-translate-y-0.5" style={{ borderColor: PCOL[p].c + '66', color: PCOL[p].d, background: focus === p ? PCOL[p].t : '#fff' }}><i className="size-2 rounded-full" style={{ background: PCOL[p].c }} />{phaseOf(p).name}</button>)}
      </div>
    </div>
  )
}

export function Donut({ data, center, sub }: { data: { label: string; value: number; color: string }[]; center: string; sub: string }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1
  const R = 62, C = 2 * Math.PI * R
  let off = 0
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-40 shrink-0" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
        <svg viewBox="0 0 160 160" className="-rotate-90">
          <circle cx="80" cy="80" r={R} fill="none" stroke="#e2e8f0" strokeWidth="20" />
          {data.map((d, i) => { const len = (d.value / total) * C; const el = <circle key={i} cx="80" cy="80" r={R} fill="none" stroke={d.color} strokeWidth="20" strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-off} style={{ animation: `pop .8s ${i * 100}ms both` }} />; off += len; return el })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center"><p className="font-mono text-2xl font-semibold">{center}</p><p className="text-[11px] text-slate-500">{sub}</p></div>
      </div>
      <ul className="min-w-36 flex-1 space-y-2 text-sm">{data.map((d) => <li key={d.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: d.color }} />{d.label}</span><span className="font-mono tabular-nums text-slate-600">{d.value}</span></li>)}</ul>
    </div>
  )
}

export function PlanBars({ plan, phases }: { plan: PlanItem[]; phases: PhaseId[] }) {
  const rows = phases.map((p) => ({ p, h: plan.filter((x) => x.phase === p && x.status === 'hecha').length, c: plan.filter((x) => x.phase === p && x.status === 'en curso').length, d: plan.filter((x) => x.phase === p && x.status === 'pendiente').length })).filter((r) => r.h + r.c + r.d > 0)
  if (!rows.length) return <p className="text-sm text-slate-500">Cuando agregue acciones a su plan, verá aquí el avance por fase.</p>
  const max = Math.max(...rows.map((r) => r.h + r.c + r.d))
  return (
    <div>
      <ul className="space-y-3.5">{rows.map((r, i) => (
        <li key={r.p} className="flex items-center gap-3"><span className="w-24 shrink-0 truncate text-[13px] font-medium" style={{ color: PCOL[r.p].d }}>{phaseOf(r.p).name}</span>
          <div className="flex h-5 flex-1 overflow-hidden rounded-full bg-slate-100" style={{ width: '100%' }}><div className="flex h-full origin-left" style={{ width: `${((r.h + r.c + r.d) / max) * 100}%`, animation: `grow-x 1s ${i * 90}ms cubic-bezier(.16,1,.3,1) both` }}>
            <span className="h-full bg-emerald-500" style={{ flex: r.h }} /><span className="h-full bg-electric" style={{ flex: r.c }} /><span className="h-full bg-slate-300" style={{ flex: r.d }} /></div></div>
          <span className="w-10 text-right font-mono text-xs text-slate-500">{r.h}/{r.h + r.c + r.d}</span></li>))}</ul>
      <p className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-emerald-500" />Hecha</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-electric" />En curso</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-slate-300" />Pendiente</span></p>
    </div>
  )
}

export function Spark({ values, color = '#7c3aed' }: { values: number[]; color?: string }) {
  const max = Math.max(...values, 1)
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${28 - (v / max) * 24}`).join(' ')
  return <svg viewBox="0 0 100 30" className={cn('h-8 w-24')} aria-hidden="true"><polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="anim-draw" /></svg>
}
