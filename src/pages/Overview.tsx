import { useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { Badge, Button, Card, CountUp, Icon, PageTransition, SectionHeading, StatCard } from '../components/ui'
import { useJitter } from '../lib/hooks'

const HALLS = ['Hall A', 'Hall B', 'Hall C'] as const

const CRAH = [
  { id: 'CRAH-01', temp: 18.2 },
  { id: 'CRAH-02', temp: 18.4 },
  { id: 'CRAH-03', temp: 18.1 },
  { id: 'CRAH-04', temp: 23.8 },
]

const RACKS = [
  { id: 'R-01', temp: 21.4 }, { id: 'R-02', temp: 21.8 }, { id: 'R-03', temp: 22.1 }, { id: 'R-04', temp: 22.5 },
  { id: 'R-05', temp: 21.9 }, { id: 'R-06', temp: 22.4 }, { id: 'R-07', temp: 23.0 }, { id: 'R-08', temp: 22.6 },
  { id: 'R-09', temp: 22.3 }, { id: 'R-10', temp: 23.1 }, { id: 'R-11', temp: 22.8 }, { id: 'R-12', temp: 23.5 },
  { id: 'R-13', temp: 24.9 }, { id: 'R-14', temp: 29.4 }, { id: 'R-15', temp: 24.4 }, { id: 'R-16', temp: 23.2 },
]

const ALERTS = [
  { id: 1, icon: 'thermostat', title: 'HALL-B · RACK-14', body: 'Intake 29.4 °C (+2.4 °C above 27.0 °C limit)' },
  { id: 2, icon: 'mode_fan', title: 'HALL-B · CRAH-04', body: 'Return air 23.8 °C · Fan speed -18%' },
]

function tempTone(t: number) {
  if (t >= 27) return { bg: 'bg-thermal-alert', text: 'text-on-thermal-alert', ring: 'ring-thermal-alert' }
  if (t >= 24) return { bg: 'bg-thermal-alert/50', text: 'text-on-surface', ring: 'ring-thermal-alert/50' }
  return { bg: 'bg-primary/25', text: 'text-on-surface', ring: 'ring-primary/20' }
}

export function Overview() {
  const [hall, setHall] = useState<(typeof HALLS)[number]>('Hall B')
  const [selected, setSelected] = useState('R-14')
  const [acked, setAcked] = useState<number[]>([])
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('24h')

  const pue = useJitter(1.18, { amplitude: 0.01, decimals: 2, min: 1.1, max: 1.3 })
  const cue = useJitter(0.24, { amplitude: 0.004, decimals: 2, min: 0.2, max: 0.3 })
  const coolingLoad = useJitter(412, { amplitude: 3, decimals: 0, min: 395, max: 430 })
  const selectedRack = RACKS.find((r) => r.id === selected) ?? RACKS[13]

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Telemetry live · Updated moments ago"
        title="Facility Energy & Cooling Overview"
        description="Unified view of live PUE, cooling load, and rack-level thermal anomalies across the Ashburn facility."
        action={
          <Button variant="secondary" icon="download">
            Export Telemetry
          </Button>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
        <StatCard index={0} icon="bolt" label="Facility PUE" value={pue.toFixed(2)} sub="Target ≤ 1.20 ratio" delta="-0.04 vs 30d" deltaTone="good" />
        <StatCard index={1} icon="eco" label="Carbon Intensity (CUE)" value={cue.toFixed(2)} sub="kgCO₂e per IT kWh" delta="86% 24/7 CFE" deltaTone="good" />
        <StatCard index={2} icon="ac_unit" label="Cooling Load" value={coolingLoad.toFixed(0)} unit="kW" sub="Chilled water & CRAH" delta="15.2% total" deltaTone="neutral" />
        <StatCard index={3} icon="thermostat" label="Thermal Alerts" value={<CountUp value={2} duration={700} />} sub="Active cooling anomalies" delta="Hall B attention" deltaTone="bad" />
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md flex-wrap">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Data-Center Floor Thermal Map</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Select any rack or CRAH unit to inspect intake temperature and cooling draw.</p>
          </div>
          <div className="flex gap-gutter-xs p-1 rounded bg-surface border border-outline-variant">
            {HALLS.map((h) => (
              <button
                key={h}
                onClick={() => setHall(h)}
                className={clsx(
                  'px-gutter-md py-gutter-xs rounded font-label text-label-lg transition-colors duration-state-change',
                  hall === h ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                )}
              >
                {h}
              </button>
            ))}
          </div>
        </header>

        <div className="grid lg:grid-cols-[1fr_300px] gap-gutter-lg">
          <div className="rounded bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-md text-on-surface-variant tracking-wide">HALL-B · HIGH-DENSITY COMPUTE</span>
              <div className="flex items-center gap-gutter-lg">
                <span className="flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
                  <span className="w-3 h-3 rounded-sm bg-primary/25" /> Nominal (18–26 °C)
                </span>
                <span className="flex items-center gap-gutter-xs font-label text-label-sm text-thermal-alert">
                  <span className="w-3 h-3 rounded-sm bg-thermal-alert" /> Thermal Alert (≥ 27 °C)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-gutter-md">
              {CRAH.map((c) => {
                const tone = tempTone(c.temp)
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelected(c.id)}
                    className={clsx(
                      'rounded-md p-gutter-md flex flex-col items-center gap-gutter-xs border border-outline-variant transition-all duration-state-change hover:ring-2',
                      tone.bg,
                      tone.ring,
                      selected === c.id && 'ring-2 ring-primary'
                    )}
                  >
                    <Icon name="mode_fan" className={clsx('text-headline-md', tone.text)} />
                    <span className={clsx('font-label text-label-sm', tone.text)}>{c.id}</span>
                    <span className={clsx('font-mono text-mono-md tabular-nums', tone.text)}>{c.temp.toFixed(1)} °C</span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-md text-on-surface-variant tracking-wide">COLD AISLE CONTAINMENT · ROW 01–02</span>
              <div className="grid grid-cols-8 gap-gutter-sm">
                {RACKS.map((r, i) => {
                  const tone = tempTone(r.temp)
                  return (
                    <motion.button
                      key={r.id}
                      onClick={() => setSelected(r.id)}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.02 }}
                      whileHover={{ scale: 1.06 }}
                      className={clsx(
                        'rounded-md p-gutter-sm flex flex-col items-center gap-[2px] border border-outline-variant transition-all duration-state-change',
                        tone.bg,
                        selected === r.id && 'ring-2 ring-primary'
                      )}
                    >
                      <span className={clsx('font-label text-label-sm', tone.text)}>{r.id}</span>
                      <span className={clsx('font-mono text-[11px] tabular-nums', tone.text)}>{r.temp.toFixed(1)}°</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          </div>

          <motion.div
            key={selected}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md h-fit"
          >
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Selected Unit</span>
            <span className="font-headline text-headline-md text-on-surface">HALL-B · RACK-{selected.replace('R-', '')}</span>
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant">Intake Temp</span>
                <span className={clsx('font-mono text-mono-md tabular-nums', tempTone(selectedRack.temp).text === 'text-on-thermal-alert' ? 'text-thermal-alert' : 'text-on-surface')}>
                  {selectedRack.temp.toFixed(1)} °C
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant">Power Draw</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">31.8 kW</span>
              </div>
            </div>
            <Button variant="secondary" icon="search" className="mt-gutter-sm">
              Inspect Zone
            </Button>
          </motion.div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-gutter-lg">
        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-surface">Thermal & Cooling Alerts</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Immediate threshold exceptions</p>
            </div>
            <Badge tone="thermal">{ALERTS.length - acked.length} active</Badge>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            {ALERTS.map((a) => {
              const isAcked = acked.includes(a.id)
              return (
                <div
                  key={a.id}
                  className={clsx(
                    'flex items-center gap-gutter-md p-gutter-md rounded border transition-colors duration-200',
                    isAcked ? 'border-outline-variant bg-surface opacity-50' : 'border-thermal-alert/30 bg-thermal-alert-container/20'
                  )}
                >
                  <Icon name={a.icon} className="text-headline-md text-thermal-alert shrink-0" />
                  <div className="flex-1 flex flex-col">
                    <span className="font-label text-label-lg text-on-surface">{a.title}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">{a.body}</span>
                  </div>
                  <Button variant={isAcked ? 'ghost' : 'secondary'} disabled={isAcked} onClick={() => setAcked((v) => [...v, a.id])} className="shrink-0 !px-gutter-md !py-gutter-xs">
                    {isAcked ? 'Acknowledged' : 'Acknowledge'}
                  </Button>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between flex-wrap gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-surface">Energy & Cooling Efficiency</h2>
              <p className="font-body text-body-sm text-on-surface-variant">IT load vs. cooling overhead (kW)</p>
            </div>
            <div className="flex gap-gutter-xs p-1 rounded bg-surface border border-outline-variant">
              {(['24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={clsx(
                    'px-gutter-sm py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change',
                    range === r ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </header>
          <div className="flex items-center gap-gutter-lg">
            <div className="flex-1 h-10 rounded-full overflow-hidden flex border border-outline-variant">
              <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 0.9 }} className="bg-primary flex items-center px-gutter-sm">
                <span className="font-label text-label-sm text-on-primary whitespace-nowrap">IT Load: 2,298 kW</span>
              </motion.div>
              <motion.div initial={{ width: 0 }} animate={{ width: '15%' }} transition={{ duration: 0.9, delay: 0.2 }} className="bg-thermal-alert flex items-center justify-center">
                <span className="font-label text-label-sm text-on-thermal-alert whitespace-nowrap hidden sm:inline">412 kW</span>
              </motion.div>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <span className="font-mono text-mono-lg text-primary tabular-nums">1.09</span>
              <span className="font-label text-label-sm text-on-surface-variant">pPUE</span>
            </div>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Cooling: <span className="text-thermal-alert">412 kW</span> — stable within the {range} window with no sustained CRAH surge.
          </p>
        </Card>
      </div>
    </PageTransition>
  )
}
