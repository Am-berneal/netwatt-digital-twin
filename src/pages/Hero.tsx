import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button, Card, CountUp, GlowOrbs, Icon, PageTransition, ThreeBarChart } from '../components/ui'

const PILLARS = [
  { icon: 'thermostat', title: 'Thermal-coupled', body: 'Every placement decision is priced against the cooling load it creates, not just the grid-carbon signal.' },
  { icon: 'verified', title: 'Confidence-weighted', body: 'Telemetry with a known attribution gap is excluded from aggressive consolidation automatically.' },
  { icon: 'fact_check', title: 'Honestly audited', body: 'Every optimizer decision is logged with its confidence, so nothing is claimed that cannot be shown.' },
]

export function Hero() {
  return (
    <PageTransition>
      <section className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-section items-center">
        <GlowOrbs className="z-0" />
        <div className="relative z-10 flex flex-col items-start gap-gutter-lg">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-primary-container border border-primary/30 font-mono text-mono-md text-primary"
          >
            <Icon name="dns" className="text-headline-md" /> BATCH-482 · 64× H100 QUEUED
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.5 }}
            className="font-display text-display-lg text-on-surface text-balance"
          >
            See the cost consolidation hides.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty"
          >
            Cooling-aware GPU scheduling pairs live rack telemetry with chilled-water capacity — routing AI workloads
            away from thermal hotspots before CRAH overhead erases the consolidation gains every carbon-aware
            scheduler reports, but none of them measure.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.5 }}>
            <Link to="/overview">
              <Button variant="primary" trailingIcon="arrow_forward">
                View Live Twin
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-3 gap-gutter-md w-full pt-gutter-md border-t border-outline-variant"
          >
            {[
              { label: 'Net facility saving', value: -22, suffix: '%', tone: 'text-primary' },
              { label: 'Nodes under twin', value: 48, suffix: '', tone: 'text-on-surface' },
              { label: 'Telemetry confidence', value: 94, suffix: '%', tone: 'text-trusted' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                className="flex flex-col gap-gutter-xs cursor-default"
                whileHover={{ y: -3 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 + i * 0.08, duration: 0.4 }}
              >
                <span className={`font-display text-headline-lg tabular-nums ${s.tone}`}>
                  <CountUp value={s.value} suffix={s.suffix} duration={1200} />
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">{s.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div className="relative z-10" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
          <Card className="w-full p-gutter-lg flex flex-col gap-gutter-md" interactive>
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-sm text-on-surface">Total Facility Power Impact</h2>
                <p className="font-body text-body-sm text-on-surface-variant">IT + cooling overhead per 100 GPU jobs</p>
              </div>
              <span className="font-mono text-mono-md text-primary tabular-nums">-22% net</span>
            </header>
            <ThreeBarChart
              bars={[
                { label: 'Baseline', value: 1.0, display: '1.00×', tone: 'secondary' },
                { label: 'Naive-Optimized', value: 1.14, display: '1.14×', tone: 'thermal' },
                { label: 'Cooling-Corrected', value: 0.78, display: '0.78×', tone: 'primary' },
              ]}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              A naive packing optimizer <span className="text-thermal-alert">raises</span> net power 14% once CRAH
              overhead is counted. The cooling-corrected scheduler is the only version that actually nets a saving.
            </p>
          </Card>
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-gutter-lg">
        {PILLARS.map((p, i) => (
          <Card
            key={p.title}
            className="p-gutter-lg flex flex-col gap-gutter-sm"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1, duration: 0.4 }}
            whileHover={{ y: -3 }}
            interactive
          >
            <motion.div
              className="w-10 h-10 rounded bg-primary-container border border-primary/30 flex items-center justify-center"
              whileHover={{ scale: 1.12, rotate: 6 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              <Icon name={p.icon} className="text-headline-md text-primary" />
            </motion.div>
            <h3 className="font-title text-title-sm text-on-surface">{p.title}</h3>
            <p className="font-body text-body-sm text-on-surface-variant">{p.body}</p>
          </Card>
        ))}
      </section>
    </PageTransition>
  )
}
