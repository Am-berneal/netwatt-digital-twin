import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Badge, Button, Card, Icon, PageTransition, SectionHeading } from '../components/ui'
import { useLiveClock } from '../lib/hooks'

const NODE_BARS = [
  { node: 'B02-N03', value: -14.2 },
  { node: 'B02-N04', value: -11.8 },
  { node: 'B02-N05', value: -4.6 },
  { node: 'B01-N01 (Ref)', value: 21.4 },
]

type Msg = { role: 'user' | 'assistant'; text: string; time: string }

const SUGGESTIONS = [
  'Which nodes have the worst net savings today?',
  'What is driving the CRAH-04 alert?',
  'Is Batch-482 still queued?',
  'Which GPUs are excluded from consolidation?',
]

const RESPONSES: Record<string, string> = {
  'what is driving the crah-04 alert':
    'CRAH-04 return air is 23.8 °C, 1.4 °C above nominal, correlated with RACK-14 intake at 29.4 °C. This is the same thermal event excluding GPU-03 from consolidation.',
  'is batch-482 still queued':
    'BATCH-482 (64× H100) is queued and recommended to defer 3 hours into the 14:00–17:00 UTC window, where projected intensity drops to 92 gCO₂/kWh — a 50% reduction.',
  'which gpus are excluded from consolidation':
    'GPU-03 and GPU-05 are currently excluded — both show attribution gaps (missing namespace label under time-slicing, and a stale MIG power counter) and are treated as low-confidence until resolved.',
}

export function Assistant() {
  const clock = useLiveClock()
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'user', text: 'Which nodes have the worst net savings today?', time: '10:56 UTC' },
  ])
  const [showBrief, setShowBrief] = useState(true)
  const [input, setInput] = useState('')

  function ask(q: string) {
    const time = clock.slice(0, 5) + ' UTC'
    setMessages((m) => [...m, { role: 'user', text: q, time }])
    setShowBrief(q.toLowerCase().includes('worst net savings'))
    setInput('')
    const key = Object.keys(RESPONSES).find((k) => q.toLowerCase().includes(k))
    if (key) {
      setTimeout(() => {
        setMessages((m) => [...m, { role: 'assistant', text: RESPONSES[key], time: clock.slice(0, 5) + ' UTC' }])
      }, 500)
    }
  }

  return (
    <PageTransition>
      <SectionHeading
        eyebrow="Live Twin Context"
        title="Facility Telemetry Assistant"
        description="Ask the twin a plain-English question and get a synthesized answer computed against the live simulated dataset — no custom dashboard query required."
      />

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md min-h-[120px]">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xl flex flex-col gap-gutter-xs ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={
                      m.role === 'user'
                        ? 'px-gutter-md py-gutter-sm rounded-lg bg-primary-container text-on-primary-container font-body text-body-md'
                        : 'px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-variant text-on-surface font-body text-body-md'
                    }
                  >
                    {m.text}
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant">{m.time}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {showBrief && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card className="p-gutter-lg flex flex-col gap-gutter-md bg-surface">
                  <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
                    <div className="flex items-center gap-gutter-sm">
                      <Icon name="analytics" className="text-headline-md text-primary" />
                      <span className="font-title text-title-sm text-on-surface">Synthesized Telemetry Brief</span>
                    </div>
                    <Badge tone="primary">HALL-B · 48 NODES SCANNED</Badge>
                  </header>
                  <p className="font-body text-body-md text-on-surface-variant">
                    <span className="font-mono text-on-surface">B02-N03</span> (-14.2% net) and{' '}
                    <span className="font-mono text-on-surface">B02-N04</span> (-11.8% net) account for 74% of the facility's
                    unrecovered cooling overhead.
                  </p>

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">Net Energy Savings vs. Cooling Overhead (Today)</span>
                    {NODE_BARS.map((b, i) => (
                      <div key={b.node} className="flex items-center gap-gutter-md">
                        <span className="font-mono text-mono-md text-on-surface w-28 shrink-0">{b.node}</span>
                        <div className="flex-1 h-5 rounded-full bg-surface-container-high overflow-hidden relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, Math.abs(b.value) * 3.5)}%` }}
                            transition={{ delay: i * 0.1, duration: 0.6 }}
                            className={`h-full rounded-full ${b.value < 0 ? 'bg-thermal-alert' : 'bg-trusted'}`}
                          />
                        </div>
                        <span className={`font-mono text-mono-md w-14 text-right tabular-nums ${b.value < 0 ? 'text-thermal-alert' : 'text-trusted'}`}>
                          {b.value > 0 ? '+' : ''}
                          {b.value}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="font-body text-body-sm text-on-surface-variant pt-gutter-sm border-t border-outline-variant">
                    Linked telemetry: CRAH-04 return air 23.8 °C · RACK-14 intake 29.4 °C
                  </p>
                  <Badge tone="trusted" className="self-start">
                    Cooling-corrected rebalance available
                  </Badge>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap gap-gutter-sm">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="px-gutter-sm py-gutter-xs rounded-full border border-outline-variant text-on-surface-variant font-label text-label-sm hover:border-primary/60 hover:text-on-surface transition-colors duration-state-change"
            >
              {s}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) ask(input.trim())
          }}
          className="flex items-center gap-gutter-sm p-gutter-sm rounded-lg bg-surface border border-outline-variant"
        >
          <Icon name="terminal" className="text-headline-md text-on-surface-variant ml-gutter-xs" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your data center"
            className="flex-1 bg-transparent outline-none font-body text-body-md text-on-surface placeholder:text-on-surface-variant"
          />
          <Button variant="primary" trailingIcon="arrow_upward" type="submit" className="!px-gutter-md !py-gutter-sm">
            Ask
          </Button>
        </form>
      </Card>
    </PageTransition>
  )
}
