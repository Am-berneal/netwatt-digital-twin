import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Badge, Card, Icon, PageTransition, SectionHeading } from '../components/ui'

const THRESHOLDS = [
  { label: 'Max Rack Power Density', value: '≤ 42.0 kW / rack' },
  { label: 'Inlet Air Temp Ceiling', value: '≤ 27.0 °C' },
  { label: 'CRAH Cooling Headroom', value: '≥ 15.0% reserve' },
]

const RUNS = [
  { id: 'RUN-1221-06', time: '10:54 UTC', scope: 'Hall A · Rack R-04', density: 36.4, temp: 23.8, pass: true },
  {
    id: 'RUN-1221-05', time: '10:38 UTC', scope: 'Hall B · Rack R-14', density: 45.8, temp: 28.4, pass: false,
    node: 'HALL-B · B01-N01', zone: 'CRAH-04 Zone',
  },
  { id: 'RUN-1221-04', time: '10:15 UTC', scope: 'Hall B · Rack R-08', density: 39.1, temp: 24.9, pass: true },
  { id: 'RUN-1221-03', time: '09:52 UTC', scope: 'Hall C · Rack R-03', density: 34.8, temp: 22.6, pass: true },
  { id: 'RUN-1221-02', time: '09:30 UTC', scope: 'Hall A · Rack R-02', density: 37.5, temp: 24.2, pass: true },
  { id: 'RUN-1221-01', time: '09:05 UTC', scope: 'Hall B · Rack R-01', density: 35.2, temp: 23.1, pass: true },
]

export function Compliance() {
  const [expanded, setExpanded] = useState<string | null>('RUN-1221-05')
  const passed = RUNS.filter((r) => r.pass).length

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="POLICY-THERMAL-04 · Auto-generated · 11:00 UTC"
        title="Thermal-Density Policy Compliance Report"
        description="Every consolidation run evaluated automatically against the facility's thermal-density guardrails before being allowed to commit."
      />

      <div className="flex items-center gap-gutter-sm">
        <Badge tone="trusted">
          <Icon name="check_circle" className="text-label-lg" /> {passed} Passed
        </Badge>
        <Badge tone="thermal">
          <Icon name="warning" className="text-label-lg" /> {RUNS.length - passed} Flagged
        </Badge>
      </div>

      <div className="grid sm:grid-cols-3 gap-gutter-lg">
        {THRESHOLDS.map((t) => (
          <Card key={t.label} className="p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">{t.label}</span>
            <span className="font-mono text-mono-lg text-on-surface">{t.value}</span>
          </Card>
        ))}
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="fact_check" className="text-headline-md text-primary" />
            <h2 className="font-headline text-headline-md text-on-surface">Consolidation Run Evaluations</h2>
          </div>
          <span className="font-label text-label-sm text-on-surface-variant">Window · 09:00–11:00 UTC</span>
        </header>

        <div className="grid grid-cols-[160px_1.3fr_1.2fr_140px] gap-gutter-md px-gutter-md py-gutter-xs text-on-surface-variant font-label text-label-sm uppercase tracking-wide border-b border-outline-variant">
          <span>Run ID · Time</span>
          <span>Target Scope</span>
          <span>Peak Density / Temp</span>
          <span>Policy Status</span>
        </div>

        <div className="flex flex-col divide-y divide-outline-variant">
          {RUNS.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
              <div className={clsx('grid grid-cols-[160px_1.3fr_1.2fr_140px] gap-gutter-md px-gutter-md py-gutter-md items-center', !r.pass && 'bg-thermal-alert-container/10')}>
                <div className="flex flex-col">
                  <span className="font-mono text-mono-md text-on-surface">{r.id}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{r.time}</span>
                </div>
                <span className="font-body text-body-sm text-on-surface">{r.scope}</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {r.density} kW · {r.temp} °C
                </span>
                {r.pass ? (
                  <span className="font-label text-label-sm text-trusted flex items-center gap-gutter-xs">
                    <Icon name="check_circle" className="text-label-lg" /> PASS
                  </span>
                ) : (
                  <button
                    onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                    className="font-label text-label-sm text-thermal-alert flex items-center gap-gutter-xs hover:underline"
                  >
                    <Icon name="warning" className="text-label-lg" /> FAIL · FLAGGED
                    <Icon name={expanded === r.id ? 'expand_less' : 'expand_more'} className="text-label-lg" />
                  </button>
                )}
              </div>
              <AnimatePresence>
                {expanded === r.id && !r.pass && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mx-gutter-md mb-gutter-md p-gutter-lg rounded bg-thermal-alert-container/15 border border-thermal-alert/30 flex flex-col gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <Icon name="thermostat" className="text-headline-md text-thermal-alert" />
                        <span className="font-label text-label-lg text-on-thermal-alert-container">
                          Policy Threshold Breach — Node {r.node} ({r.zone})
                        </span>
                        <Badge tone="thermal" className="ml-auto">
                          Run halted · guardrail triggered
                        </Badge>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface border border-outline-variant">
                          <span className="font-label text-label-sm text-on-surface-variant">Max Rack Power Density (Limit: 42.0 kW)</span>
                          <span className="font-mono text-mono-lg text-thermal-alert tabular-nums">{r.density} kW</span>
                          <span className="font-label text-label-sm text-thermal-alert">+{(r.density - 42).toFixed(1)} kW (+{(((r.density - 42) / 42) * 100).toFixed(1)}%) over</span>
                        </div>
                        <div className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface border border-outline-variant">
                          <span className="font-label text-label-sm text-on-surface-variant">Inlet Air Temp Ceiling (Limit: 27.0 °C)</span>
                          <span className="font-mono text-mono-lg text-thermal-alert tabular-nums">{r.temp} °C</span>
                          <span className="font-label text-label-sm text-thermal-alert">+{(r.temp - 27).toFixed(1)} °C (+{(((r.temp - 27) / 27) * 100).toFixed(1)}%) over</span>
                        </div>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Consolidation was automatically capped at {r.node} to keep CRAH-04 reserve headroom above 15.0%.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </Card>
    </PageTransition>
  )
}
