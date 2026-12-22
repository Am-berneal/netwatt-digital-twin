import { useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { Card, CountUp, PageTransition, SectionHeading, StatCard } from '../components/ui'

const STRATEGIES = [
  { name: 'Baseline', sub: 'Unconstrained round-robin placement', it: 1980, cooling: 700, total: 2680, deltaLabel: null },
  { name: 'Naive-Optimized', sub: 'Dense packing triggers CRAH surge', it: 1840, cooling: 1070, total: 2910, deltaLabel: '+8.6%' },
  { name: 'Cooling-Corrected', sub: 'Thermal-aware aisle load balancing', it: 1840, cooling: 300, total: 2140, deltaLabel: '-20.1%' },
]

const DENSITY = [32, 44, 58, 49, 28, 64, 78, 82, 54, 41, 36, 47, 51, 68, 94, 91, 76, 62, 45, 38, 56, 72, 60, 42]

function densityTone(v: number) {
  if (v >= 85) return 'bg-thermal-alert text-on-thermal-alert'
  if (v >= 65) return 'bg-thermal-alert/50 text-on-surface'
  if (v >= 45) return 'bg-primary/40 text-on-surface'
  return 'bg-primary/15 text-on-surface-variant'
}

export function Analytics() {
  const [selected, setSelected] = useState(14) // index of 94%
  const maxTotal = Math.max(...STRATEGIES.map((s) => s.total))

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Reconciled against live telemetry"
        title="Honest Savings & Node-Density Analytics"
        description="The net facility impact of each scheduling strategy, reconciled with the thermal cost it actually created — not the gross number a carbon-only optimizer would report."
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
        <StatCard index={0} icon="memory" label="GPU Utilization" value={<CountUp value={84.2} decimals={1} />} unit="%" delta="+22.7%" deltaTone="good" />
        <StatCard index={1} icon="bolt" label="PUE" value={<CountUp value={1.16} decimals={2} />} delta="-0.13 ratio" deltaTone="good" />
        <StatCard index={2} icon="water_drop" label="WUE" value={<CountUp value={0.38} decimals={2} />} unit="L/kWh" delta="-29.6%" deltaTone="good" />
        <StatCard index={3} icon="eco" label="Grid Carbon Intensity" value={<CountUp value={132} />} unit="gCO₂/kWh" sub="current" deltaTone="neutral" />
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-surface">Honest Savings Comparison</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Total facility power draw (IT compute + CRAH cooling overhead) across scheduling strategies.</p>
        </div>

        <div className="flex flex-col gap-gutter-lg">
          {STRATEGIES.map((s, i) => (
            <div key={s.name} className="flex flex-col gap-gutter-xs">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-title text-title-sm text-on-surface">{s.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{s.sub}</span>
                </div>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">{s.total.toLocaleString()} kW</span>
                  {s.deltaLabel && (
                    <span className={clsx('font-label text-label-sm tabular-nums', s.deltaLabel.startsWith('-') ? 'text-trusted' : 'text-thermal-alert')}>
                      ({s.deltaLabel})
                    </span>
                  )}
                </div>
              </div>
              <div className="h-9 rounded-full overflow-hidden flex border border-outline-variant" style={{ width: `${(s.total / maxTotal) * 100}%` }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(s.it / s.total) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className="bg-primary flex items-center px-gutter-sm"
                >
                  <span className="font-label text-label-sm text-on-primary whitespace-nowrap">{s.it.toLocaleString()} IT</span>
                </motion.div>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(s.cooling / s.total) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 + 0.15 }}
                  className="bg-thermal-alert flex items-center px-gutter-sm"
                >
                  <span className="font-label text-label-sm text-on-thermal-alert whitespace-nowrap">{s.cooling.toLocaleString()} Cooling</span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md flex-wrap">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Cluster Node-Density Heatmap</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Rack-level GPU allocation density mapped against thermal headroom across Hall B (48 nodes).</p>
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
              <span className="w-3 h-3 rounded-sm bg-primary/15" /> Cool · 20%
            </span>
            <span className="flex items-center gap-gutter-xs font-label text-label-sm text-thermal-alert">
              <span className="w-3 h-3 rounded-sm bg-thermal-alert" /> Hotspot · 98%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-8 gap-gutter-sm">
          {DENSITY.map((v, i) => (
            <motion.button
              key={i}
              onClick={() => setSelected(i)}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.015 }}
              whileHover={{ scale: 1.08 }}
              className={clsx('aspect-square rounded-md flex items-center justify-center font-mono text-mono-md tabular-nums transition-all', densityTone(v), selected === i && 'ring-2 ring-primary')}
            >
              {v}%
            </motion.button>
          ))}
        </div>
        <p className="font-body text-body-sm text-on-surface-variant pt-gutter-sm border-t border-outline-variant">
          Selected: <span className="font-mono text-on-surface">B02-N03 · {DENSITY[selected]}% GPU density · 29.4 °C intake</span> — click any node cell to inspect thermal headroom.
        </p>
      </Card>
    </PageTransition>
  )
}
