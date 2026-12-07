import {
  Children, cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { AlertOctagon, CheckCircle2, Eye, EyeOff, HelpCircle, Info, Loader2, ShieldCheck, X } from 'lucide-react'
import { Link } from '@/routing/router'

export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

/* ───────────── Logo ───────────── */
export function LogoMark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2e1065" /><stop offset="1" stopColor="#0f0a24" /></linearGradient>
        <linearGradient id="lg-loop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a78bfa" /><stop offset="0.5" stopColor="#c4b5fd" /><stop offset="1" stopColor="#fb923c" /></linearGradient>
      </defs>
      <rect width="48" height="48" rx="15" fill="url(#lg-bg)" />
      <rect x="1" y="1" width="46" height="46" rx="14" fill="none" stroke="rgba(167,139,250,.35)" />
      <path d="M24 24c-3.6-5.2-6.8-7.4-10.4-7.4a7.4 7.4 0 0 0 0 14.8c3.6 0 6.8-2.2 10.4-7.4s6.8-7.4 10.4-7.4a7.4 7.4 0 0 1 0 14.8c-3.6 0-6.8-2.2-10.4-7.4z" fill="none" stroke="url(#lg-loop)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="13.6" cy="24" r="2.6" fill="#0f0a24" stroke="#c4b5fd" strokeWidth="1.6" />
      <circle cx="34.4" cy="24" r="2.6" fill="#fb923c" stroke="#fff" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="3" fill="#fff" />
      <circle cx="24" cy="24" r="1.2" fill="#7c3aed" />
      <path d="M37 9.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#fdba74" />
    </svg>
  )
}
export function Logo({ light = false, mark = false }: { light?: boolean; mark?: boolean }) {
  return (
    <span className="group inline-flex items-center gap-3">
      <LogoMark className="shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-[-10deg] group-hover:scale-110" />
      {!mark && (
        <span className="flex flex-col leading-none">
          <span className={cn('text-[20px] font-bold tracking-tight', light ? 'text-white' : 'text-ink')}>EMA<span className="text-coral">∞</span>DevOps</span>
          <span className={cn('mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em]', light ? 'text-violet-300' : 'text-slate-500')}>Mejora continua</span>
        </span>
      )}
    </span>
  )
}

/* ───────────── Tooltip ───────────── */
export function Tip({ text, side = 'top', children }: { text: string; side?: 'top' | 'bottom' | 'right' | 'left'; children: ReactElement }) {
  const id = useId()
  const pos = {
    top: 'bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0',
    bottom: 'top-full left-1/2 mt-2 -translate-x-1/2 -translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0',
    right: 'left-full top-1/2 ml-2 -translate-y-1/2 -translate-x-1 group-hover/tip:translate-x-0 group-focus-within/tip:translate-x-0',
    left: 'right-full top-1/2 mr-2 -translate-y-1/2 translate-x-1 group-hover/tip:translate-x-0 group-focus-within/tip:translate-x-0',
  }[side]
  const child = Children.only(children)
  return (
    <span className="group/tip relative inline-flex">
      {isValidElement(child) ? cloneElement(child as ReactElement<Record<string, unknown>>, { 'aria-describedby': id }) : child}
      <span id={id} role="tooltip" className={cn('pointer-events-none absolute z-[70] w-max max-w-[16rem] rounded-xl bg-ink px-3 py-1.5 text-center text-xs font-medium leading-snug text-white opacity-0 shadow-float transition duration-200 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100', pos)}>
        {text}
      </span>
    </span>
  )
}
export function Help({ text }: { text: string }) {
  return (
    <Tip text={text}>
      <button type="button" aria-label={`Ayuda: ${text}`} className="inline-grid size-5 place-items-center rounded-full text-slate-400 transition hover:text-brand focus-visible:text-brand">
        <HelpCircle size={15} />
      </button>
    </Tip>
  )
}

/* ───────────── Button ───────────── */
type BtnProps = { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'; size?: 'sm' | 'md' | 'lg'; loading?: boolean; icon?: ReactNode; to?: string; iconRight?: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
const ripple = (e: React.MouseEvent<HTMLElement>) => {
  const el = e.currentTarget, r = el.getBoundingClientRect(), d = Math.max(r.width, r.height)
  const dot = document.createElement('span')
  dot.className = 'ripple-dot'
  dot.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`
  el.appendChild(dot); setTimeout(() => dot.remove(), 700)
}
export function Button({ variant = 'primary', size = 'md', loading, icon, iconRight, to, className, children, disabled, onClick, ...rest }: BtnProps) {
  const cls = cn(
    'relative overflow-hidden inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-full font-medium transition duration-200 ease-out-expo active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
    size === 'sm' && 'h-9 px-4 text-[13px]', size === 'md' && 'h-11 px-5 text-sm', size === 'lg' && 'h-14 px-8 text-base',
    variant === 'primary' && 'shine bg-brand text-white shadow-[0_8px_20px_-8px_rgba(124,58,237,.7)] hover:-translate-y-0.5 hover:bg-indigo-vib',
    variant === 'secondary' && 'border-2 border-slate-300 bg-white text-ink hover:-translate-y-0.5 hover:border-brand hover:text-brand-deep',
    variant === 'soft' && 'bg-brand-soft text-brand-deep hover:bg-violet-100',
    variant === 'ghost' && 'text-slate-600 hover:bg-slate-100 hover:text-ink',
    variant === 'danger' && 'bg-red-600 text-white hover:-translate-y-0.5 hover:bg-red-700',
    className,
  )
  const inner = (<>{loading ? <Loader2 size={16} className="animate-spin" /> : icon}{children}{!loading && iconRight}</>)
  if (to && !disabled) return <Link to={to} onClick={ripple} className={cls}>{inner}</Link>
  return <button className={cls} disabled={disabled || loading} onClick={(e) => { ripple(e); onClick?.(e) }} {...rest}>{inner}</button>
}

/* ───────────── Badge / Beacon ───────────── */
export function Badge({ children, tone = 'slate', mono = false, className }: { children: ReactNode; tone?: 'slate' | 'brand' | 'coral' | 'blue' | 'green' | 'red' | 'amber'; mono?: boolean; className?: string }) {
  const t = { slate: 'border-slate-300 bg-slate-50 text-slate-700', brand: 'border-violet-200 bg-brand-soft text-brand-deep', coral: 'border-orange-200 bg-orange-50 text-orange-800', blue: 'border-blue-200 bg-blue-50 text-blue-800', green: 'border-emerald-200 bg-emerald-50 text-emerald-800', red: 'border-red-200 bg-red-50 text-red-800', amber: 'border-amber-200 bg-amber-50 text-amber-900' }[tone]
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', mono && 'font-mono text-[11px] uppercase tracking-wider', t, className)}>{children}</span>
}
export function Beacon({ tone = 'coral', label }: { tone?: 'coral' | 'brand' | 'blue' | 'green'; label: string }) {
  const c = { coral: 'bg-coral', brand: 'bg-brand', blue: 'bg-electric', green: 'bg-emerald-500' }[tone]
  return (
    <span className="inline-flex items-center gap-2 edge rounded-full bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600">
      <span className={cn('size-1.5 rounded-full', c, tone === 'coral' && 'anim-pulse-ring')} />{label}
    </span>
  )
}

/* ───────────── Reveal / CountUp ───────────── */
export function Reveal({ children, delay = 0, className, as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const T = Tag as 'div'
  return <T ref={ref} style={{ transitionDelay: `${delay}ms` }} className={cn('reveal', on && 'in', className)}>{children}</T>
}
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1100)
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return <span ref={ref} className="tabular-nums">{v}{suffix}</span>
}

/* ───────────── Overlays ───────────── */
export function Overlay({ open, onClose, side, label, children, width = 'max-w-lg', dismissible = true }: { open: boolean; onClose: () => void; side?: 'right' | 'left'; label: string; children: ReactNode; width?: string; dismissible?: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) { e.stopPropagation(); onClose() }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open, onClose, dismissible])
  if (!open) return null
  return createPortal(
    <div className={cn('fixed inset-0 z-[80] flex', side === 'right' ? 'justify-end' : side === 'left' ? 'justify-start' : 'items-center justify-center p-4')}>
      <div className="absolute inset-0 bg-ink/35 backdrop-blur-sm" style={{ animation: 'fade-up .3s both' }} onClick={dismissible ? onClose : undefined} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={cn('edge-strong relative flex max-h-full w-full flex-col bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,.35)] outline-none', side === 'right' ? `h-full ${width} rounded-l-[2rem]` : side === 'left' ? `h-full ${width} rounded-r-[2rem]` : `${width} rounded-[2rem] anim-pop`)}
        style={side ? { animation: `${side === 'right' ? 'slide-in-right' : 'slide-in-left'} .5s cubic-bezier(.16,1,.3,1) both` } : undefined}>
        {children}
      </div>
    </div>, document.body)
}
export function Modal({ open, onClose, title, description, children, footer, width }: { open: boolean; onClose: () => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode; width?: string }) {
  return (
    <Overlay open={open} onClose={onClose} label={title} width={width}>
      <header className="flex items-start justify-between gap-4 p-7 pb-3">
        <div><h2 className="text-xl">{title}</h2>{description && <p className="mt-1.5 text-sm text-slate-500">{description}</p>}</div>
        <Tip text="Cerrar (Esc)" side="left"><button onClick={onClose} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full text-slate-500 transition hover:rotate-90 hover:bg-slate-100"><X size={18} /></button></Tip>
      </header>
      {children && <div className="overflow-y-auto px-7 py-3">{children}</div>}
      {footer && <footer className="flex flex-wrap justify-end gap-3 p-7 pt-4">{footer}</footer>}
    </Overlay>
  )
}
export function Drawer({ open, onClose, title, description, children, footer, width = 'max-w-md' }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; footer?: ReactNode; width?: string }) {
  return (
    <Overlay open={open} onClose={onClose} side="right" label={title} width={width}>
      <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-7">
        <div><h2 className="text-xl">{title}</h2>{description && <p className="mt-1.5 text-sm text-slate-500">{description}</p>}</div>
        <Tip text="Cerrar (Esc)" side="left"><button onClick={onClose} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full text-slate-500 transition hover:rotate-90 hover:bg-slate-100"><X size={18} /></button></Tip>
      </header>
      <div className="flex-1 overflow-y-auto p-7">{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-7">{footer}</footer>}
    </Overlay>
  )
}

/* ───────────── Toasts + confirmaciones ───────────── */
export type ToastKind = 'auth' | 'info' | 'error' | 'success'
interface ToastItem { id: number; kind: ToastKind; title: string; msg?: string }
interface ConfirmOpts { title: string; message: string; confirmLabel?: string; danger?: boolean; requireText?: string }
interface UICtx { toast: (kind: ToastKind, title: string, msg?: string) => void; confirm: (o: ConfirmOpts) => Promise<boolean> }
const UI = createContext<UICtx>(null as never)
export const useUI = () => useContext(UI)

const TOAST_STYLE: Record<ToastKind, { box: string; icon: ReactNode; bar: string; label: string }> = {
  auth: { box: 'border-blue-200 bg-blue-50 text-blue-950', icon: <ShieldCheck className="text-blue-600" size={22} />, bar: 'bg-blue-500', label: 'Acceso' },
  info: { box: 'border-amber-300 bg-amber-50 text-amber-950', icon: <Info className="text-amber-600" size={22} />, bar: 'bg-amber-400', label: 'Información' },
  error: { box: 'border-red-200 bg-red-50 text-red-950', icon: <AlertOctagon className="text-red-600" size={22} />, bar: 'bg-red-500', label: 'Error' },
  success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-950', icon: <CheckCircle2 className="text-emerald-600" size={22} />, bar: 'bg-emerald-500', label: 'Listo' },
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [conf, setConf] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const [typed, setTyped] = useState('')
  const n = useRef(0)
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback((kind: ToastKind, title: string, msg?: string) => {
    const id = ++n.current
    setToasts((t) => [...t.slice(-3), { id, kind, title, msg }])
    window.setTimeout(() => dismiss(id), 5500)
  }, [dismiss])
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => { setTyped(''); setConf({ ...o, resolve }) }), [])
  const close = (v: boolean) => { conf?.resolve(v); setConf(null) }

  return (
    <UI.Provider value={{ toast, confirm }}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6" aria-live="polite">
          {toasts.map((t) => {
            const s = TOAST_STYLE[t.kind]
            return (
              <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'} className={cn('pointer-events-auto relative overflow-hidden rounded-3xl border p-4 pr-12 shadow-[0_18px_40px_-14px_rgba(15,23,42,.3)]', s.box)} style={{ animation: 'toast-in .5s cubic-bezier(.16,1,.3,1) both' }}>
                <div className="flex gap-3">
                  <span className="mt-0.5 shrink-0">{s.icon}</span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] opacity-70">{s.label}</p>
                    <p className="text-sm font-semibold leading-snug">{t.title}</p>
                    {t.msg && <p className="mt-0.5 text-[13px] leading-snug opacity-85">{t.msg}</p>}
                  </div>
                </div>
                <button onClick={() => dismiss(t.id)} aria-label="Cerrar notificación" className="absolute right-3 top-3 grid size-7 place-items-center rounded-full opacity-60 transition hover:bg-black/5 hover:opacity-100"><X size={15} /></button>
                <span className={cn('absolute inset-x-0 bottom-0 h-1 origin-left', s.bar)} style={{ animation: 'progress-shrink 5.5s linear forwards' }} />
              </div>
            )
          })}
        </div>, document.body)}
      <Modal open={!!conf} onClose={() => close(false)} title={conf?.title ?? ''} width="max-w-md"
        footer={<>
          <Button variant="secondary" onClick={() => close(false)}>Cancelar</Button>
          <Button variant={conf?.danger ? 'danger' : 'primary'} disabled={!!conf?.requireText && typed !== conf.requireText} onClick={() => close(true)}>{conf?.confirmLabel ?? 'Confirmar'}</Button>
        </>}>
        <div className="flex gap-4">
          <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', conf?.danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600')}>{conf?.danger ? <AlertOctagon size={24} /> : <Info size={24} />}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-relaxed text-slate-600">{conf?.message}</p>
            {conf?.requireText && <Input className="mt-4" label={`Escriba "${conf.requireText}" para confirmar`} value={typed} onChange={(e) => setTyped(e.target.value)} />}
          </div>
        </div>
      </Modal>
    </UI.Provider>
  )
}

/* ───────────── Formularios ───────────── */
const fieldBase = 'field w-full rounded-2xl px-4 text-sm text-ink placeholder:text-slate-400 disabled:bg-slate-50 disabled:text-slate-400'
interface FieldWrap { label: string; hint?: string; error?: string; tip?: string; className?: string }
function Wrap({ id, label, hint, error, tip, required, children, className }: FieldWrap & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <label htmlFor={id} className="text-[13px] font-medium text-slate-700">{label}{required && <span className="text-red-600" aria-hidden="true"> *</span>}</label>
        {tip && <Help text={tip} />}
      </div>
      {children}
      {error ? <p id={`${id}-e`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-red-700"><AlertOctagon size={13} />{error}</p> : hint && <p id={`${id}-h`} className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
export function Input({ label, hint, error, tip, className, required, ...rest }: FieldWrap & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Wrap {...{ id, label, hint, error, tip, required, className }}>
      <input id={id} required={required} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} className={cn(fieldBase, 'h-11', error && '!border-red-500')} {...rest} />
    </Wrap>
  )
}
export function PasswordInput(props: FieldWrap & InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false)
  const id = useId()
  const { label, hint, error, tip, className, required, ...rest } = props
  return (
    <Wrap {...{ id, label, hint, error, tip, required, className }}>
      <div className="relative">
        <input id={id} type={show ? 'text' : 'password'} required={required} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} className={cn(fieldBase, 'h-11 pr-12', error && '!border-red-500')} {...rest} />
        <span className="absolute right-1.5 top-1.5">
          <Tip text={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={show} className="grid size-8 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </Tip>
        </span>
      </div>
    </Wrap>
  )
}
export function Select({ label, hint, error, tip, className, required, children, ...rest }: FieldWrap & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Wrap {...{ id, label, hint, error, tip, required, className }}>
      <select id={id} required={required} aria-invalid={!!error} className={cn(fieldBase, 'h-11 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%2364748b%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10', error && '!border-red-500')} {...rest}>{children}</select>
    </Wrap>
  )
}
export function TextArea({ label, hint, error, tip, className, required, ...rest }: FieldWrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Wrap {...{ id, label, hint, error, tip, required, className }}>
      <textarea id={id} required={required} aria-invalid={!!error} className={cn(fieldBase, 'min-h-28 py-3', error && '!border-red-500')} {...rest} />
    </Wrap>
  )
}
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn('relative h-6 w-11 shrink-0 rounded-full transition duration-300', checked ? 'bg-brand' : 'bg-slate-300')}>
      <span className={cn('absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-out-expo', checked && 'translate-x-5')} />
    </button>
  )
}

/* ───────────── Varios ───────────── */
export function Bar({ pct, color = '#7c3aed', h = 'h-2.5' }: { pct: number; color?: string; h?: string }) {
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-slate-100', h)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full origin-left rounded-full" style={{ width: `${pct}%`, background: color, animation: 'grow-x 1.1s cubic-bezier(.16,1,.3,1) both' }} />
    </div>
  )
}
export function Card({ children, className, hover = false }: { children: ReactNode; className?: string; hover?: boolean }) {
  const move = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return <div onMouseMove={hover ? move : undefined} className={cn('edge rounded-[1.75rem] bg-white p-6', hover && 'spot transition duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift', className)}>{children}</div>
}
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} className={cn('transition-transform duration-200 ease-out will-change-transform', className)} style={{ transformStyle: 'preserve-3d' }}
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; ref.current!.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)` }}
      onMouseLeave={() => { ref.current!.style.transform = '' }}>{children}</div>
  )
}
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  return (
    <span ref={ref} className="inline-block transition-transform duration-300 ease-out-expo"
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)` }}
      onMouseLeave={() => { ref.current!.style.transform = '' }}>{children}</span>
  )
}
export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="anim-up flex flex-col items-center rounded-[2rem] border-2 border-dashed border-slate-300 bg-alabaster/60 px-6 py-14 text-center">
      <span className="anim-float grid size-16 place-items-center rounded-3xl bg-brand-soft text-brand">{icon}</span>
      <h3 className="mt-5 text-lg">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-slate-100', className)} aria-hidden="true" />
}
export function PageHeader({ eyebrow, title, text, actions }: { eyebrow?: string; title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="anim-up mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-brand">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {text && <p className="mt-3 text-[15px] leading-relaxed text-slate-500">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}
export function Popover({ trigger, children, align = 'right', width = 'w-80' }: { trigger: (p: { open: boolean; toggle: () => void }) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const d = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', d); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', d); document.removeEventListener('keydown', k) }
  }, [open])
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && <div className={cn('anim-pop edge-strong absolute top-full z-50 mt-3 rounded-3xl bg-white p-2', width, align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left')}>{children(() => setOpen(false))}</div>}
    </div>
  )
}
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
