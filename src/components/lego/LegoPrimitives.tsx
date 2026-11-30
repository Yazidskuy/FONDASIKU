import type { ButtonHTMLAttributes, ReactNode } from 'react'

type BrickTone = 'surface' | 'surface-2' | 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'dark'

interface BrickCardProps {
  children: ReactNode
  tone?: BrickTone
  studs?: number
  className?: string
}

const TONE_STYLES: Record<BrickTone, { card: string; stud: string }> = {
  surface: {
    card: 'bg-[var(--surface)] text-[var(--text-strong)] border border-[var(--border)]',
    stud: 'bg-[var(--surface-2)] border border-[var(--border)]',
  },
  'surface-2': {
    card: 'bg-[var(--surface-2)] text-[var(--text-strong)] border border-[var(--border)]',
    stud: 'bg-[var(--surface)] border border-[var(--border)]',
  },
  red: {
    card: 'bg-[var(--brick-red)] text-white border border-black/15',
    stud: 'bg-[#DE213E]',
  },
  yellow: {
    card: 'bg-[var(--brick-yellow)] text-[var(--text-strong)] border border-black/10',
    stud: 'bg-[#FFD454]',
  },
  blue: {
    card: 'bg-[var(--brick-blue)] text-white border border-black/15',
    stud: 'bg-[#1772BD]',
  },
  green: {
    card: 'bg-[var(--brick-green)] text-white border border-black/15',
    stud: 'bg-[#39923E]',
  },
  orange: {
    card: 'bg-[var(--brick-orange)] text-white border border-black/15',
    stud: 'bg-[#F58524]',
  },
  dark: {
    card: 'bg-[var(--text-strong)] text-white border border-white/10',
    stud: 'bg-[#282E36]',
  },
}

/**
 * Kartu modular bergaya kepingan LEGO dengan radius 16px, gloss 30% atas, dan stud opsional.
 */
export function BrickCard({ children, tone = 'surface', studs = 0, className = '' }: BrickCardProps) {
  const styles = TONE_STYLES[tone]

  return (
    <div className={`lego-card lego-gloss ${styles.card} ${className}`}>
      {studs > 0 && (
        <div
          aria-hidden="true"
          className="relative z-10 flex items-center gap-2 px-4 pt-3 pb-0.5"
        >
          {Array.from({ length: studs }).map((_, idx) => (
            <span key={idx} className={`lego-stud ${styles.stud}`} />
          ))}
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
}

type ButtonVariant = 'primary' | 'secondary' | 'yellow' | 'surface'

interface BrickButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  children: ReactNode
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--brick-red)] text-white border-b-[3px] border-black/25 shadow-[var(--shadow-brick)]',
  secondary:
    'bg-[var(--brick-blue)] text-white border-b-[3px] border-black/25 shadow-[var(--shadow-brick)]',
  yellow:
    'bg-[var(--brick-yellow)] text-[var(--text-strong)] border-b-[3px] border-black/20 shadow-[var(--shadow-brick)]',
  surface:
    'bg-[var(--surface)] text-[var(--text-strong)] border border-[var(--border)] border-b-[3px] border-b-[#BFC8D4] shadow-[var(--shadow-brick)]',
}

/**
 * Tombol taktil LEGO dengan radius 12px, lapisan gloss, dan animasi snap 90ms.
 */
export function BrickButton({
  variant = 'primary',
  children,
  className = '',
  type = 'button',
  ...props
}: BrickButtonProps) {
  return (
    <button
      type={type}
      className={`lego-gloss lego-snap inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-[14px] font-bold tracking-[-0.01em] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  )
}

interface BrickChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: ReactNode
}

/**
 * Chip filter modular untuk aksi cepat dan navigasi filter.
 */
export function BrickChip({ active = false, children, className = '', ...props }: BrickChipProps) {
  return (
    <button
      type="button"
      className={`lego-snap inline-flex items-center gap-1.5 rounded-[12px] px-3 py-1.5 text-[12px] font-semibold cursor-pointer border ${
        active
          ? 'bg-[var(--brick-blue)] text-white border-black/15 shadow-[0_2px_0_rgba(0,0,0,0.12)]'
          : 'bg-[var(--surface)] text-[var(--text-strong)] border-[var(--border)] hover:bg-[var(--surface-2)]'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Placeholder skeleton bergaya brick untuk loading konten parsial.
 */
export function SkeletonBrick({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`lego-skeleton rounded-[12px] ${className}`} />
}
