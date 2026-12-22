export const carbonForecastSeries = [
  { t: 'Now', v: 184 }, { t: '11:00', v: 220 }, { t: '13:00', v: 170 }, { t: '14:00', v: 120 },
  { t: '17:00', v: 92 }, { t: '19:00', v: 108 }, { t: '21:00', v: 156 },
]

export const HALL_BASELINE: Record<'A' | 'B' | 'C', number> = { A: 184, B: 184, C: 196 }

export function simulateCarbonWindow(hall: 'A' | 'B' | 'C', aggressiveness: number) {
  const baseline = HALL_BASELINE[hall] ?? 184
  const reductionPct = Math.round(30 + (aggressiveness / 100) * 40)
  const projectedIntensity = Math.round(baseline * (1 - reductionPct / 100))
  const estimatedSavingsKg = +((reductionPct / 50) * 41.6 * (baseline / 184)).toFixed(1)
  const windowHours = Math.round(2 + (aggressiveness / 100) * 3)
  return {
    hall,
    aggressiveness,
    baseline,
    targetWindowStart: '14:00',
    targetWindowEnd: `${14 + windowHours}:00`,
    reductionPct,
    projectedIntensity,
    estimatedSavingsKg,
  }
}
