import React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import clsx from 'clsx'
import { useCountUp } from '../lib/hooks'

/** Animated mount-in number counter, built on the useCountUp hook. Drop-in for any numeric stat. */
export function CountUp({
  value,
  decimals = 0,
  duration = 1000,
  prefix = '',
  suffix = '',
}: {
  value: number
  decimals?: number
  duration?: number
  prefix?: string
  suffix?: string
}) {
  const v = useCountUp(value, duration)
  return (
    <>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </>
  )
}

/** Soft, slowly-drifting blurred color blobs for ambient depth behind hero/header content. Purely decorative, pointer-events disabled. */
export function GlowOrbs({ className }: { className?: string }) {
  return (
    <div className={clsx('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      <motion.div
        className="absolute w-[420px] h-[420px] rounded-full bg-primary/20 blur-[120px]"
        style={{ top: '-10%', left: '-6%' }}
        animate={{ x: [0, 40, -10, 0], y: [0, 20, -20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-[360px] h-[360px] rounded-full bg-thermal-alert/10 blur-[120px]"
        style={{ bottom: '-15%', right: '-8%' }}
        animate={{ x: [0, -30, 10, 0], y: [0, -25, 15, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

/** Stagger-in wrapper: animates children in sequence using framer-motion variants propagation. */
export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}
export const staggerItem = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0, 0, 1] } },
}

export function Icon({ name, className, filled }: { name: string; className?: string; filled?: boolean }) {
  return (
    <span className={clsx('material-symbols-outlined', filled && 'filled', className)} aria-hidden="true">
      {name}
    </span>
  )
}

export function LivePill({ label = 'LIVE TWIN' }: { label?: string }) {
  return (
    <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline-variant">
      <span className="relative flex w-2 h-2">
        <span className="absolute inline-flex h-full w-full rounded-full bg-primary animate-pulse-dot" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
      </span>
      <span className="font-mono text-mono-md text-on-surface tracking-wide">{label}</span>
    </div>
  )
}

export const Card = React.forwardRef<HTMLDivElement, HTMLMotionProps<'div'> & { interactive?: boolean }>(
  ({ className, interactive, children, ...props }, ref) => (
    <motion.div
      ref={ref}
      className={clsx(
        'rounded bg-surface-container border border-outline-variant',
        interactive && 'transition-colors duration-state-change ease-state-change hover:border-primary/60 hover:bg-surface-container-high cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
)
Card.displayName = 'Card'

export function Button({
  variant = 'primary',
  icon,
  trailingIcon,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: string; trailingIcon?: string }) {
  const base = 'inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded font-label text-label-lg transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97]'
  const variants: Record<string, string> = {
    primary: 'bg-primary text-on-primary hover:bg-[#79F7EA] hover:shadow-glow',
    secondary: 'bg-surface-container-high text-on-surface border border-outline hover:border-primary/60 hover:bg-surface-container-high/80',
    ghost: 'bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high',
    danger: 'bg-danger-container text-danger border border-danger/40 hover:bg-danger/10',
  }
  return (
    <button className={clsx(base, variants[variant], className)} {...props}>
      {icon && <Icon name={icon} className="text-headline-md" />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} className="text-headline-md" />}
    </button>
  )
}

export function Badge({ tone = 'default', children, className }: { tone?: 'default' | 'trusted' | 'thermal' | 'danger' | 'primary'; children: React.ReactNode; className?: string }) {
  const tones: Record<string, string> = {
    default: 'bg-surface-container-high text-on-surface-variant border-outline-variant',
    trusted: 'bg-trusted-container text-on-trusted-container border-trusted/30',
    thermal: 'bg-thermal-alert-container text-on-thermal-alert-container border-thermal-alert/30',
    danger: 'bg-danger-container text-danger border-danger/30',
    primary: 'bg-primary-container text-on-primary-container border-primary/30',
  }
  return (
    <span className={clsx('inline-flex items-center gap-gutter-xs px-gutter-sm py-[3px] rounded-full border font-label text-label-sm', tones[tone], className)}>
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-gutter-md flex-wrap">
      <div className="flex flex-col gap-gutter-xs max-w-2xl">
        {eyebrow && <span className="font-mono text-mono-md text-primary tracking-wide uppercase">{eyebrow}</span>}
        <h1 className="font-display text-display-sm text-on-surface text-balance">{title}</h1>
        {description && <p className="font-body text-body-md text-on-surface-variant text-pretty">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  icon,
  label,
  value,
  unit,
  delta,
  deltaTone = 'good',
  sub,
  index = 0,
}: {
  icon: string
  label: string
  value: React.ReactNode
  unit?: string
  delta?: string
  deltaTone?: 'good' | 'bad' | 'neutral'
  sub?: string
  index?: number
}) {
  const deltaColor = deltaTone === 'good' ? 'text-trusted' : deltaTone === 'bad' ? 'text-thermal-alert' : 'text-on-surface-variant'
  return (
    <Card
      className="p-gutter-lg flex flex-col gap-gutter-sm"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.2, 0, 0, 1] }}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">{label}</span>
        <Icon name={icon} className="text-headline-md text-primary" />
      </div>
      <div className="flex items-baseline gap-gutter-xs">
        <span className="font-display text-mono-lg text-on-surface tabular-nums">{value}</span>
        {unit && <span className="font-body text-body-sm text-on-surface-variant">{unit}</span>}
      </div>
      {(delta || sub) && (
        <div className="flex items-center gap-gutter-xs">
          {delta && <span className={clsx('font-label text-label-sm tabular-nums', deltaColor)}>{delta}</span>}
          {sub && <span className="font-body text-body-sm text-on-surface-variant">{sub}</span>}
        </div>
      )}
    </Card>
  )
}

export function ThreeBarChart({
  bars,
  height = 144,
}: {
  bars: { label: string; value: number; display: string; tone: 'secondary' | 'thermal' | 'primary' }[]
  height?: number
}) {
  const max = Math.max(...bars.map((b) => b.value))
  const toneBg: Record<string, string> = { secondary: 'bg-secondary', thermal: 'bg-thermal-alert', primary: 'bg-primary' }
  const toneText: Record<string, string> = { secondary: 'text-on-surface-variant', thermal: 'text-thermal-alert', primary: 'text-primary' }
  return (
    <div className="rounded bg-surface border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
      <div className="grid grid-cols-3 gap-gutter-md items-end pt-gutter-md" style={{ height }}>
        {bars.map((b, i) => (
          <div key={b.label} className="flex flex-col items-center gap-gutter-xs h-full justify-end">
            <span className={clsx('font-label text-label-sm tabular-nums', toneText[b.tone])}>{b.display}</span>
            <motion.div
              className={clsx('w-full rounded-sm', toneBg[b.tone])}
              initial={{ height: 0 }}
              animate={{ height: `${(b.value / max) * 100}%` }}
              transition={{ duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.2, 0, 0, 1] }}
            />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-gutter-md pt-gutter-xs border-t border-outline-variant text-center">
        {bars.map((b) => (
          <span key={b.label} className={clsx('font-label text-label-sm', toneText[b.tone])}>
            {b.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function ProgressRing({ pct, size = 168, stroke = 14, label, sub }: { pct: number; size?: number; stroke?: number; label: string; sub?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#1A3B42" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#4FD1C5"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (pct / 100) * c }}
          transition={{ duration: 1.1, ease: [0.2, 0, 0, 1] }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-headline-lg text-on-surface tabular-nums">{label}</span>
        {sub && <span className="font-body text-body-sm text-on-surface-variant">{sub}</span>}
      </div>
    </div>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-state-change ease-state-change',
        checked ? 'bg-primary-container border-primary' : 'bg-surface-container-high border-outline'
      )}
    >
      <motion.span
        className={clsx('inline-block h-5 w-5 rounded-full', checked ? 'bg-primary' : 'bg-on-surface-variant')}
        animate={{ x: checked ? 22 : 3 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
      {label && <span className="sr-only">{label}</span>}
    </button>
  )
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.99, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -10, scale: 0.99, filter: 'blur(4px)' }}
      transition={{ duration: 0.38, ease: [0.2, 0, 0, 1] }}
      className="flex flex-col gap-section"
    >
      {children}
    </motion.div>
  )
}
