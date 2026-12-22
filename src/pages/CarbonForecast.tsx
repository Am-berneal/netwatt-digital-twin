import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Badge, Button, Card, Icon, PageTransition, SectionHeading } from '../components/ui'
import { useJitter } from '../lib/hooks'
import { apiPost } from '../lib/api'

const HALLS = ['A', 'B', 'C'] as const
type Hall = (typeof HALLS)[number]
const HALL_BASELINE: Record<Hall, number> = { A: 184, B: 184, C: 196 }

const SERIES = [
  { t: 'Now', v: 184 }, { t: '11:00', v: 220 }, { t: '13:00', v: 170 }, { t: '14:00', v: 120 },
  { t: '17:00', v: 92 }, { t: '19:00', v: 108 }, { t: '21:00', v: 156 },
]

const WINDOW_START = 3 // index of 14:00
const WINDOW_END = 4 // index of 17:00

export function CarbonForecast() {
  const [applied, setApplied] = useState(false)
  const [hall, setHall] = useState<Hall>('B')
  const [aggressiveness, setAggressiveness] = useState(50)
  const liveIntensity = useJitter(HALL_BASELINE[hall], { amplitude: 2, decimals: 0, min: HALL_BASELINE[hall] - 14, max: HALL_BASELINE[hall] + 16 })

  const baseline = HALL_BASELINE[hall]
  const localReductionPct = Math.round(30 + (aggressiveness / 100) * 40)
  const localProjectedIntensity = Math.round(baseline * (1 - localReductionPct / 100))
  const localEstimatedSavings = +((localReductionPct / 50) * 41.6 * (baseline / 184)).toFixed(1)
  const localWindowHours = Math.round(2 + (aggressiveness / 100) * 3)
  const localWindowEnd = 14 + localWindowHours

  type SimResult = { reductionPct: number; projectedIntensity: number; estimatedSavingsKg: number; targetWindowStart: string; targetWindowEnd: string; confidence?: number }
  const [sim, setSim] = useState<SimResult | null>(null)
  const [simSource, setSimSource] = useState<'api' | 'fallback' | null>(null)

  useEffect(() => {
    const localFallback: SimResult = {
      reductionPct: localReductionPct,
      projectedIntensity: localProjectedIntensity,
      estimatedSavingsKg: localEstimatedSavings,
      targetWindowStart: '14:00',
      targetWindowEnd: `${localWindowEnd}:00`,
    }
    const id = setTimeout(() => {
      apiPost<SimResult>('/carbon-forecast/simulate', { hall, aggressiveness }, localFallback).then((res) => {
        setSim(res.data)
        setSimSource(res.source)
      })
    }, 250) // debounce slider drags
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall, aggressiveness])

  const reductionPct = sim?.reductionPct ?? localReductionPct
  const projectedIntensity = sim?.projectedIntensity ?? localProjectedIntensity
  const estimatedSavings = sim?.estimatedSavingsKg ?? localEstimatedSavings
  // The trained model (model-service) picks a real target window anchored to the
  // actual current time, not always 14:00-17:00 like the local fallback formula —
  // so render whatever start/end it actually returned instead of assuming 14:00.
  const windowStart = sim?.targetWindowStart ?? '14:00'
  const windowEnd = sim?.targetWindowEnd ?? `${localWindowEnd}:00`

  const width = 680
  const height = 220
  const padding = 24
  const max = Math.max(...SERIES.map((s) => s.v))
  const min = Math.min(...SERIES.map((s) => s.v))

  const points = useMemo(
    () =>
      SERIES.map((s, i) => {
        const x = padding + (i / (SERIES.length - 1)) * (width - padding * 2)
        const y = height - padding - ((s.v - min) / (max - min)) * (height - padding * 2)
        return { x, y, ...s }
      }),
    [max, min]
  )
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Projection refreshed every 15 minutes"
        title="Carbon-Aware Workload Scheduling"
        description="10-hour grid carbon-intensity projection paired with automated batch-job windowing for deferrable jobs."
        action={
          <Button variant="secondary" icon="download">
            Export Forecast
          </Button>
        }
      />

      <div className="flex items-center gap-gutter-sm">
        <Badge tone="primary">
          <Icon name="dns" className="text-label-lg" /> BATCH-482 · 64× H100 QUEUED
        </Badge>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md flex-wrap">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Projected Grid Carbon Intensity</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Hourly gCO₂e/kWh forecast for PJM Ashburn substation</p>
          </div>
          <div className="flex gap-gutter-lg">
            <div className="flex flex-col items-end">
              <span className="font-label text-label-sm text-on-surface-variant">Live Intensity (Now)</span>
              <span className="font-mono text-mono-lg text-on-surface tabular-nums">{liveIntensity} gCO₂/kWh</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="font-label text-label-sm text-on-surface-variant">Window Low</span>
              <span className="font-mono text-mono-lg text-primary tabular-nums">92 gCO₂/kWh</span>
            </div>
          </div>
        </header>

        <div className="relative rounded bg-surface border border-outline-variant p-gutter-md overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[560px]" style={{ height }}>
            <defs>
              <linearGradient id="carbonFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4FD1C5" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#4FD1C5" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* recommended window band */}
            <motion.rect
              x={points[WINDOW_START].x}
              y={padding}
              width={points[WINDOW_END].x - points[WINDOW_START].x}
              height={height - padding * 2}
              fill="#4FD1C5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.1 }}
              transition={{ delay: 0.4 }}
            />
            <motion.path d={areaPath} fill="url(#carbonFill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />
            <motion.path
              d={linePath}
              fill="none"
              stroke="#4FD1C5"
              strokeWidth={2.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
            />
            {points.map((p, i) => (
              <g key={p.t}>
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={i >= WINDOW_START && i <= WINDOW_END ? 5 : 3.5}
                  fill={i >= WINDOW_START && i <= WINDOW_END ? '#4FD1C5' : '#9AAFB4'}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.05 }}
                />
                <text x={p.x} y={height - 4} textAnchor="middle" fill="#9AAFB4" fontSize="11" fontFamily="Source Code Pro">
                  {p.t}
                </text>
                <text x={p.x} y={p.y - 10} textAnchor="middle" fill={i >= WINDOW_START && i <= WINDOW_END ? '#4FD1C5' : '#DFF5FA'} fontSize="11" fontFamily="Source Code Pro">
                  {p.v}
                </text>
              </g>
            ))}
          </svg>
          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant mt-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant">Projected Intensity (gCO₂/kWh)</span>
            <span className="font-label text-label-sm text-primary">Recommended Window (14:00–17:00 UTC) · Confidence: 94%</span>
          </div>
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-center gap-gutter-sm">
          <Icon name="tune" className="text-headline-md text-primary" />
          <h2 className="font-headline text-headline-md text-on-surface">What-If Simulator</h2>
          <div className="ml-auto flex items-center gap-gutter-sm">
            {sim?.confidence && <Badge tone="trusted">Model confidence {Math.round(sim.confidence * 100)}%</Badge>}
            {simSource && (
              <Badge tone={simSource === 'api' ? 'primary' : 'default'}>
                <Icon name={simSource === 'api' ? 'cloud_done' : 'cloud_off'} className="text-label-lg" />
                {simSource === 'api' ? 'netwatt-api' : 'local fallback'}
              </Badge>
            )}
          </div>
        </header>
        <p className="font-body text-body-sm text-on-surface-variant -mt-gutter-sm">Simulated projection, not live telemetry.</p>

        <div className="grid md:grid-cols-2 gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Target Hall</span>
            <div className="flex gap-gutter-sm">
              {HALLS.map((h) => (
                <button
                  key={h}
                  onClick={() => setHall(h)}
                  className={`flex-1 py-gutter-sm rounded font-label text-label-lg border transition-colors duration-state-change ${
                    hall === h ? 'bg-primary-container text-on-primary-container border-primary' : 'border-outline-variant text-on-surface-variant hover:border-primary/40'
                  }`}
                >
                  Hall {h}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Scheduling Aggressiveness</span>
              <span className="font-mono text-mono-md text-primary">{aggressiveness}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={aggressiveness}
              onChange={(e) => setAggressiveness(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              Higher values defer more deferrable work into the cleanest window, trading a wider delay for deeper carbon cuts.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-outline-variant">
          <motion.div key={`win-${windowStart}-${windowEnd}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Target Window</span>
            <span className="font-mono text-mono-md text-on-surface">{windowStart} – {windowEnd} UTC</span>
          </motion.div>
          <motion.div key={`int-${projectedIntensity}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Projected Intensity</span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {projectedIntensity} gCO₂/kWh (-{reductionPct}%)
            </span>
          </motion.div>
          <motion.div key={`sav-${estimatedSavings}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">Estimated Savings</span>
            <span className="font-mono text-mono-md text-trusted tabular-nums">{estimatedSavings} kgCO₂e</span>
          </motion.div>
        </div>

        <div className="flex items-center justify-between gap-gutter-md flex-wrap pt-gutter-sm">
          <p className="font-body text-body-sm text-on-surface-variant max-w-xl">
            Applying commits Hall {hall}'s queued BATCH-482 to this window. The Thermal Guardrail Agent still has final veto if rack
            headroom changes before {windowStart} UTC.
          </p>
          <Button
            variant={applied ? 'secondary' : 'primary'}
            icon={applied ? 'check' : undefined}
            onClick={() => setApplied(true)}
            disabled={applied}
          >
            {applied ? `Reschedules Batch-482 to ${windowStart} UTC · Hall ${hall}` : 'Apply This Scenario'}
          </Button>
        </div>
      </Card>
    </PageTransition>
  )
}
