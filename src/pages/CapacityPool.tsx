import { motion } from 'framer-motion'
import { Badge, Card, CountUp, Icon, PageTransition, ProgressRing, SectionHeading, StatCard } from '../components/ui'

const TOP_NODES = [
  { node: 'HALL-A · A04-N08', model: '8× H100', gpus: 16.8, pct: 11.3 },
  { node: 'HALL-B · B01-N06', model: '8× H100', gpus: 14.1, pct: 9.5 },
  { node: 'HALL-A · A02-N11', model: '8× A100', gpus: 12.3, pct: 8.3 },
  { node: 'HALL-C · C03-N04', model: '8× H100', gpus: 11.1, pct: 7.5 },
  { node: 'HALL-B · B01-N01', model: '8× A100', gpus: 9.8, pct: 6.6 },
]

export function CapacityPool() {
  const maxPct = Math.max(...TOP_NODES.map((n) => n.pct))

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Window · 24h rolling · Simulated fleet · 384 GPUs"
        title="Reclaimed Idle GPU Capacity Pool"
        description="Idle capacity reclaimed through thermal-aware consolidation, aggregated into a single fleet-wide pool rather than reported node-by-node."
      />

      <div className="grid lg:grid-cols-[320px_1fr] gap-gutter-lg">
        <Card className="p-gutter-xl flex flex-col items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-xs self-start">
            <Icon name="donut_large" className="text-headline-md text-primary" />
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Fleet Capacity Pool Meter</span>
          </div>
          <ProgressRing pct={38.6} label="38.6%" sub="Fleet Reclaimed" size={200} />
          <div className="grid grid-cols-2 gap-gutter-md w-full pt-gutter-md border-t border-outline-variant">
            <div className="flex flex-col">
              <span className="font-mono text-mono-lg text-on-surface tabular-nums">148.4</span>
              <span className="font-label text-label-sm text-on-surface-variant">GPU-equivalents of 384</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-mono-lg text-on-surface tabular-nums">235.6</span>
              <span className="font-label text-label-sm text-on-surface-variant">Active Fleet Allocated</span>
            </div>
          </div>
        </Card>

        <div className="grid sm:grid-cols-2 gap-gutter-lg content-start">
          <StatCard index={0} icon="history" label="Summed Reclaimed Hours" value={<CountUp value={3561.6} decimals={1} duration={1400} />} unit="GPU-hrs" sub="rolling 24h" />
          <StatCard index={1} icon="dns" label="Contributing Nodes" value={<CountUp value={31} duration={1000} />} unit="of 48 nodes" sub="actively consolidating" />
        </div>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between gap-gutter-md flex-wrap">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="bar_chart" className="text-headline-md text-primary" />
            <h2 className="font-headline text-headline-md text-on-surface">Top Contributing Nodes</h2>
          </div>
          <Badge tone="primary">Top 5 · 43.2% of reclaimed pool</Badge>
        </header>
        <div className="flex flex-col gap-gutter-md">
          {TOP_NODES.map((n, i) => (
            <div key={n.node} className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-title text-title-sm text-on-surface">{n.node}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{n.model}</span>
                </div>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">{n.gpus} GPUs</span>
                  <span className="font-label text-label-sm text-primary tabular-nums">{n.pct}%</span>
                </div>
              </div>
              <div className="h-2.5 rounded-full bg-surface border border-outline-variant overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(n.pct / maxPct) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.08, ease: [0.2, 0, 0, 1] }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PageTransition>
  )
}
