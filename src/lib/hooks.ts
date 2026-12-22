import { useEffect, useState, useRef } from 'react'

/** Ticking UTC clock, formatted HH:MM UTC, updates every second. */
export function useLiveClock() {
  const [time, setTime] = useState(() => formatUtc(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(formatUtc(new Date())), 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

function formatUtc(d: Date) {
  const hh = String(d.getUTCHours()).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  const ss = String(d.getUTCSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss} UTC`
}

/**
 * Jitters a base value by a small random amount at a given interval, to
 * simulate "live" telemetry. Clamped to [min, max]. Returns the current
 * value and whether it just ticked (for flash animations).
 */
export function useJitter(base: number, opts?: { amplitude?: number; intervalMs?: number; min?: number; max?: number; decimals?: number }) {
  const { amplitude = base * 0.01, intervalMs = 3500, min = -Infinity, max = Infinity, decimals = 1 } = opts || {}
  const [value, setValue] = useState(round(base, decimals))
  const dir = useRef(1)
  useEffect(() => {
    const id = setInterval(() => {
      setValue((v) => {
        dir.current = Math.random() > 0.5 ? dir.current : -dir.current
        const delta = (Math.random() * amplitude) * dir.current
        const next = clamp(v + delta, min, max)
        return round(next, decimals)
      })
    }, intervalMs + Math.random() * 1200)
    return () => clearInterval(id)
  }, [amplitude, intervalMs, min, max, decimals])
  return value
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}
function round(v: number, decimals: number) {
  const f = Math.pow(10, decimals)
  return Math.round(v * f) / f
}

/** Animates a number from 0 (or from) to a target value over a duration, easing out. Good for mount-in counters. */
export function useCountUp(target: number, durationMs = 900, from = 0) {
  const [value, setValue] = useState(from)
  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(from + (target - from) * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs])
  return value
}
