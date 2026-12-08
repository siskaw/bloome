import { Minus, Plus, X } from 'lucide-react'
import { useStore } from '../store'
import { rupiah } from '../lib/format'

const variants = {
  primary: 'bg-berry text-white hover:bg-berry-dark disabled:bg-blush disabled:text-mauve-soft',
  dark: 'bg-mauve-ink text-white hover:bg-mauve disabled:bg-mauve-soft',
  secondary: 'bg-white text-mauve border border-mauve/20 hover:border-berry',
  ghost: 'text-mauve hover:bg-blush',
  sage: 'bg-sage-soft text-sage-dark hover:bg-sage/40',
}

export function Button({ variant = 'primary', full, size = 'md', className = '', children, ...props }) {
  const sizes = { md: 'h-12 px-5 text-base', sm: 'h-9 px-4 text-sm', lg: 'h-14 px-6 text-base' }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[.97] disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Chip({ active, children, className = '', ...props }) {
  return (
    <button
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition active:scale-[.97] ${
        active ? 'bg-berry text-white' : 'border border-line bg-white text-mauve hover:border-dusty'
      } ${className}`}
      aria-pressed={active}
      {...props}
    >
      {children}
    </button>
  )
}

export function QuantitySelector({ value, onChange, min = 1, max = 10, size = 'md' }) {
  const s = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-white p-1">
      <button className={`${s} grid place-items-center rounded-full hover:bg-blush disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Kurangi">
        <Minus size={16} />
      </button>
      <span className="w-7 text-center text-sm font-bold tabular-nums" aria-live="polite">{value}</span>
      <button className={`${s} grid place-items-center rounded-full hover:bg-blush disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Tambah">
        <Plus size={16} />
      </button>
    </div>
  )
}

export const Price = ({ value, className = '' }) => <span className={`font-bold tabular-nums ${className}`}>{rupiah(value)}</span>

export function SectionTitle({ title, action, onAction }) {
  return (
    <div className="mb-3 flex items-end justify-between">
      <h2 className="font-display text-xl text-mauve">{title}</h2>
      {action && (
        <button onClick={onAction} className="text-sm font-medium text-mauve-soft underline-offset-4 hover:underline">
          {action}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center animate-fade-up">
      <div className="mb-5 grid h-24 w-24 place-items-center rounded-full bg-blush">
        <Icon size={36} className="text-dusty-dark" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-xl">{title}</h3>
      {desc && <p className="mt-2 text-sm leading-relaxed text-mauve-soft">{desc}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block" data-error={!!error}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-[#B03A4E]">{error}</span> : hint && <span className="mt-1 block text-xs text-mauve-soft">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-mauve placeholder:text-mauve-soft/60 focus:border-dusty focus:outline-none focus:ring-2 focus:ring-blush'

export function Modal({ open, title, children, onClose, actions }) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-mauve-ink/40 p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="scroll-area max-h-full w-full overflow-y-auto rounded-3xl bg-white p-6 animate-pop" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-xl">{title}</h3>
        <div className="mt-2 text-sm leading-relaxed text-mauve-soft">{children}</div>
        <div className="mt-6 flex gap-3">{actions}</div>
      </div>
    </div>
  )
}

export function BottomSheet({ open, title, onClose, children, footer }) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-mauve-ink/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="flex max-h-[85%] flex-col rounded-t-[28px] bg-ivory animate-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pb-2 pt-5">
          <h3 className="font-display text-xl">{title}</h3>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-blush" aria-label="Tutup">
            <X size={20} />
          </button>
        </div>
        <div className="scroll-area flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="border-t border-line bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  )
}

export function Toast() {
  const toast = useStore((s) => s.toast)
  if (!toast) return null
  return (
    <div className="pointer-events-none absolute inset-x-0 top-14 z-[60] flex justify-center px-6">
      <div key={toast.id} role="status" className="rounded-full bg-mauve-ink px-5 py-2.5 text-sm font-medium text-white shadow-lg animate-fade-up">
        {toast.msg}
      </div>
    </div>
  )
}

export const SimBadge = ({ children = 'Simulasi' }) => (
  <span className="inline-flex items-center rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-sage-dark">
    {children}
  </span>
)
