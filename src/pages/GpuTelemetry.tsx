import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Badge, Button, Card, Icon, PageTransition, SectionHeading } from '../components/ui'

const GPUS = [
  { id: 'GPU-01', node: 'HALL-B · B01-N01', model: 'NVIDIA H100 SXM5', power: 642, util: 88, trusted: true },
  { id: 'GPU-02', node: 'HALL-B · B01-N02', model: 'NVIDIA H100 SXM5', power: 618, util: 84, trusted: true },
  {
    id: 'GPU-03', node: 'HALL-B · B02-N03', model: 'NVIDIA H100 SXM5', power: 590, util: 76, trusted: false,
    issue: 'Missing namespace label under time-slicing', detail: 'DCGM-EXPORTER · 3/4 SLICES UNTAGGED',
  },
  { id: 'GPU-04', node: 'HALL-B · B01-N04', model: 'NVIDIA H100 SXM5', power: 654, util: 91, trusted: true },
  {
    id: 'GPU-05', node: 'HALL-B · B02-N05', model: 'NVIDIA H100 SXM5', power: 512, util: 69, trusted: false,
    issue: 'Stale MIG instance power counter', detail: 'DCGM-EXPORTER · COUNTER NOT REFRESHED 340s',
  },
  { id: 'GPU-06', node: 'HALL-B · B01-N06', model: 'NVIDIA H100 SXM5', power: 630, util: 86, trusted: true },
  { id: 'GPU-07', node: 'HALL-B · B01-N07', model: 'NVIDIA H100 SXM5', power: 604, util: 82, trusted: true },
]

export function GpuTelemetry() {
  const [expanded, setExpanded] = useState<string | null>('GPU-03')
  const trustedCount = GPUS.filter((g) => g.trusted).length
  const gapCount = GPUS.length - trustedCount

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Audit refreshed continuously"
        title="GPU Telemetry & Attribution Confidence"
        description="Per-GPU workload attribution audit ensuring the consolidation optimizer only acts on verified telemetry."
        action={
          <Button variant="secondary" icon="download">
            Export Audit
          </Button>
        }
      />

      <div className="flex items-center gap-gutter-sm">
        <Badge tone="trusted">
          <Icon name="verified" className="text-label-lg" /> {trustedCount} Trusted
        </Badge>
        <Badge tone="thermal">
          <Icon name="warning" className="text-label-lg" /> {gapCount} Attribution Gaps
        </Badge>
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-[90px_1.2fr_1.4fr_90px_80px_140px_auto] gap-gutter-md px-gutter-lg py-gutter-sm border-b border-outline-variant bg-surface-container-high">
          {['GPU ID', 'Node / Rack', 'Model', 'Power', 'Util.', 'Confidence', ''].map((h) => (
            <span key={h} className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">
              {h}
            </span>
          ))}
        </div>
        <div className="divide-y divide-outline-variant">
          {GPUS.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
              <div
                className={clsx(
                  'grid grid-cols-[90px_1.2fr_1.4fr_90px_80px_140px_auto] gap-gutter-md px-gutter-lg py-gutter-md items-center transition-colors duration-state-change',
                  !g.trusted && 'bg-thermal-alert-container/10'
                )}
              >
                <span className="font-mono text-mono-md text-on-surface">{g.id}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{g.node}</span>
                <span className="font-body text-body-sm text-on-surface">{g.model}</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">{g.power} W</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">{g.util}%</span>
                <span>
                  {g.trusted ? <Badge tone="trusted">Trusted</Badge> : <Badge tone="thermal">Attribution Gap</Badge>}
                </span>
                {g.trusted ? (
                  <span className="font-label text-label-sm text-trusted flex items-center gap-gutter-xs">
                    <Icon name="check_circle" className="text-label-lg" /> Verified
                  </span>
                ) : (
                  <button
                    onClick={() => setExpanded(expanded === g.id ? null : g.id)}
                    className="font-label text-label-sm text-thermal-alert flex items-center gap-gutter-xs hover:underline"
                  >
                    {expanded === g.id ? 'Hide issue' : 'Inspect issue'}
                    <Icon name={expanded === g.id ? 'expand_less' : 'expand_more'} className="text-label-lg" />
                  </button>
                )}
              </div>
              <AnimatePresence>
                {expanded === g.id && !g.trusted && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mx-gutter-lg mb-gutter-md p-gutter-md rounded bg-thermal-alert-container/20 border border-thermal-alert/30 flex items-start gap-gutter-md">
                      <Icon name="warning" className="text-headline-md text-thermal-alert shrink-0" />
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-lg text-on-thermal-alert-container">Detected issue: {g.issue}</span>
                        <span className="font-mono text-mono-md text-on-surface-variant">{g.detail}</span>
                        <p className="font-body text-body-sm text-on-surface-variant pt-gutter-xs">
                          This GPU is excluded from aggressive consolidation decisions until telemetry confidence is restored.
                        </p>
                      </div>
                      <Button variant="secondary" className="ml-auto shrink-0 !px-gutter-md !py-gutter-xs">
                        Inspect Exporter
                      </Button>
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
