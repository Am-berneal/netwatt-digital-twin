import { motion } from 'framer-motion'
import { Badge, Card, Icon, LivePill, PageTransition, SectionHeading } from '../components/ui'

const REVIEW = [
  { title: 'Batch-482 deferred 3 hours', body: 'into the 14:00 UTC solar window, cutting projected emissions by 41.6 kgCO₂e.' },
  { title: 'B02-N03 & B02-N04 packing capped', body: 'at 76% while CRAH-04 return air remains above 22.0 °C.' },
  { title: 'GPU-03 excluded from consolidation', body: 'due to missing namespace labels under time-slicing.' },
  { title: 'Carbon Scheduler deferral windows', body: 'are computed by a model trained on real historical PJM grid-load data — facility telemetry everywhere else in the twin is still a fixture dataset, not live sensors.' },
]

const NOT_TESTED = [
  { title: 'Hall C liquid CDU failover', body: 'has not been exercised under live AI training load.' },
  { title: 'Cross-hall pod migration', body: 'during peak utility tariff windows awaits SLA latency sign-off.' },
  { title: '15-minute PJM carbon feed', body: 'remains in staging; scheduler currently uses 60-minute intervals.' },
]

const EVENTS = [
  { time: '10:57:42 UTC', node: 'HALL-B · B02-N03', action: 'Pinned placement (CRAH-04 thermal guardrail)', tag: 'Guardrail', pct: 64 },
  { time: '10:54:18 UTC', node: 'HALL-B · B01-N01', action: 'Deferred Batch-482 to 14:00 UTC cleaner window', tag: 'Trusted', pct: 96 },
  { time: '10:49:05 UTC', node: 'HALL-B · GPU-03', action: 'Excluded from consolidation (time-slicing gap)', tag: 'Low', pct: 58 },
  { time: '10:41:30 UTC', node: 'HALL-A · A04-N08', action: 'Consolidated 4 idle inference replicas', tag: 'Trusted', pct: 98 },
  { time: '10:33:12 UTC', node: 'HALL-B · B01-N06', action: 'Balanced rack load across cold aisle 01', tag: 'High', pct: 92 },
]

function tagTone(tag: string): 'trusted' | 'thermal' | 'danger' {
  if (tag === 'Trusted' || tag === 'High') return 'trusted'
  if (tag === 'Guardrail') return 'thermal'
  return 'danger'
}

export function AuditTrail() {
  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Governance · Live Audit · 10:58 UTC"
        title="Optimizer Decision & Guardrail Log"
        description="Every action the scheduler takes is logged with its confidence, alongside what's deliberately out of scope — so nothing demoed here is claimed without a trace."
      />

      <div className="grid md:grid-cols-2 gap-gutter-lg">
        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="fact_check" className="text-headline-md text-primary" />
            <h2 className="font-headline text-headline-md text-on-surface">Decisions Worth Reviewing</h2>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {REVIEW.map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-gutter-sm p-gutter-md rounded bg-surface border border-outline-variant"
              >
                <Icon name="chevron_right" className="text-headline-md text-primary shrink-0" />
                <p className="font-body text-body-sm text-on-surface-variant">
                  <span className="text-on-surface font-label">{r.title}</span> {r.body}
                </p>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="science" className="text-headline-md text-thermal-alert" />
            <h2 className="font-headline text-headline-md text-on-surface">Not Tested Yet</h2>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {NOT_TESTED.map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-gutter-sm p-gutter-md rounded bg-thermal-alert-container/10 border border-thermal-alert/20"
              >
                <Icon name="chevron_right" className="text-headline-md text-thermal-alert shrink-0" />
                <p className="font-body text-body-sm text-on-surface-variant">
                  <span className="text-on-surface font-label">{r.title}</span> {r.body}
                </p>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Live Optimizer Audit Trail</h2>
          <LivePill label="STREAMING · LAST 5 EVENTS" />
        </header>
        <div className="grid grid-cols-[140px_1.2fr_2fr_140px] gap-gutter-md px-gutter-md py-gutter-xs text-on-surface-variant font-label text-label-sm uppercase tracking-wide border-b border-outline-variant">
          <span>Timestamp</span>
          <span>Node Affected</span>
          <span>Optimizer Action</span>
          <span>Confidence</span>
        </div>
        <div className="flex flex-col divide-y divide-outline-variant">
          {EVENTS.map((e, i) => (
            <motion.div
              key={e.time}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="grid grid-cols-[140px_1.2fr_2fr_140px] gap-gutter-md px-gutter-md py-gutter-sm items-center"
            >
              <span className="font-mono text-mono-md text-on-surface-variant">{e.time}</span>
              <span className="font-mono text-mono-md text-on-surface">{e.node}</span>
              <span className="font-body text-body-sm text-on-surface-variant">{e.action}</span>
              <Badge tone={tagTone(e.tag)}>
                {e.tag} · {e.pct}%
              </Badge>
            </motion.div>
          ))}
        </div>
      </Card>
    </PageTransition>
  )
}
