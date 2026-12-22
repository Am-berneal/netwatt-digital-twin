import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Badge, Button, Card, GlowOrbs, Icon, PageTransition, SectionHeading, Toggle } from '../components/ui'
import { apiGet, apiPost } from '../lib/api'

type AgentId = 'thermal' | 'carbon' | 'compliance' | 'capacity'

const AGENTS: {
  id: AgentId
  name: string
  role: string
  owner: string
  scope: string
  icon: string
  confidence: number
}[] = [
  { id: 'thermal', name: 'Thermal Guardrail Agent', role: 'Watches rack/CRAH telemetry, caps consolidation near thermal limits', owner: 'Facilities Eng · Hall B Shift Lead', scope: 'Read telemetry · Pin/cap placement · No power-off', icon: 'thermostat', confidence: 96 },
  { id: 'carbon', name: 'Carbon Scheduler Agent', role: 'Forecasts grid intensity, proposes deferral windows for queued batches', owner: 'Sustainability Ops', scope: 'Read grid API · Propose reschedule · Requires human apply', icon: 'eco', confidence: 91 },
  { id: 'compliance', name: 'Compliance Agent', role: 'Evaluates every consolidation run against policy thresholds before commit', owner: 'SRE Governance', scope: 'Read run plans · Halt on breach · No override', icon: 'fact_check', confidence: 99 },
  { id: 'capacity', name: 'Capacity Reclaim Agent', role: 'Finds idle GPU-equivalents fleet-wide and packs low-risk workloads', owner: 'Platform Capacity Team', scope: 'Read utilization · Suggest packing · Excludes low-confidence nodes', icon: 'donut_large', confidence: 88 },
]

const HANDOFFS = [
  { from: 'carbon', to: 'thermal', detail: '"Defer Batch-482 to 14:00 UTC" checked against current rack headroom before it is proposed.' },
  { from: 'thermal', to: 'compliance', detail: 'Pinned placement on B02-N03 submitted as a run plan for policy evaluation.' },
  { from: 'compliance', to: 'capacity', detail: 'RUN-1221-05 halted at Hall B R-14 → capacity agent re-scores reclaim pool excluding that rack.' },
  { from: 'capacity', to: 'carbon', detail: '148.4 GPU-equivalents reclaimed fed back as available headroom for the next forecast window.' },
]

const AGENT_MAP = Object.fromEntries(AGENTS.map((a) => [a.id, a]))

export function Agents() {
  const [enabled, setEnabled] = useState<Record<AgentId, boolean>>({ thermal: true, carbon: true, compliance: true, capacity: true })
  const [selected, setSelected] = useState<AgentId | null>(null)
  const [source, setSource] = useState<'api' | 'fallback' | null>(null)

  useEffect(() => {
    apiGet<{ agents: { id: AgentId; enabled: boolean }[] } | null>('/agents', null).then((res) => {
      setSource(res.source)
      if (res.data) {
        const next = { ...enabled }
        for (const a of res.data.agents) next[a.id] = a.enabled
        setEnabled(next)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleAgent(id: AgentId, value: boolean) {
    setEnabled((e) => ({ ...e, [id]: value })) // optimistic
    apiPost(`/agents/${id}/toggle`, { enabled: value }, { id, enabled: value })
  }

  return (
    <PageTransition>
      <div className="relative">
        <GlowOrbs />
        <div className="relative">
          <SectionHeading
            eyebrow="Governance · Multi-Agent System · 11:02 UTC"
            title="Agent Orchestration & Governance"
            description="NetWatt isn't one black-box optimizer. It's four specialized agents handing decisions to each other, each registered as an accountable identity with a defined scope and an owner who can kill its access instantly."
            action={
              source && (
                <Badge tone={source === 'api' ? 'trusted' : 'default'}>
                  <Icon name={source === 'api' ? 'cloud_done' : 'cloud_off'} className="text-label-lg" />
                  {source === 'api' ? 'Live API · netwatt-api' : 'Local fixture data'}
                </Badge>
              )
            }
          />
        </div>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
        <header className="flex items-center gap-gutter-sm">
          <Icon name="hub" className="text-headline-md text-primary" />
          <h2 className="font-headline text-headline-md text-on-surface">Live Decision Pipeline</h2>
        </header>

        <div className="grid md:grid-cols-4 gap-gutter-md items-stretch">
          {AGENTS.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center gap-gutter-sm md:contents">
              <motion.button
                onClick={() => setSelected(selected === a.id ? null : a.id)}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                className={`relative flex-1 text-left p-gutter-md rounded-lg border overflow-hidden transition-colors duration-state-change ${
                  selected === a.id ? 'border-primary bg-primary-container/10 shadow-glow' : 'border-outline-variant bg-surface hover:border-primary/40'
                } ${!enabled[a.id] && 'opacity-40'}`}
              >
                {enabled[a.id] && (
                  <motion.span
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', delay: i * 0.3 }}
                  />
                )}
                <div className="flex items-center justify-between mb-gutter-xs">
                  <motion.span whileHover={{ rotate: 8, scale: 1.1 }}>
                    <Icon name={a.icon} className="text-headline-lg text-primary" />
                  </motion.span>
                  <Badge tone={enabled[a.id] ? 'trusted' : 'danger'}>{enabled[a.id] ? 'ACTIVE' : 'KILLED'}</Badge>
                </div>
                <div className="font-label text-label-lg text-on-surface">{a.name}</div>
                <div className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">{a.confidence}% confidence</div>
              </motion.button>
              {i < AGENTS.length - 1 && (
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
                  className="hidden md:block shrink-0"
                >
                  <Icon name="arrow_forward" className="text-headline-md text-on-surface-variant/50" />
                </motion.span>
              )}
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selected && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="p-gutter-lg rounded-lg bg-surface border border-outline-variant flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between flex-wrap gap-gutter-sm">
                  <span className="font-title text-title-sm text-on-surface">{AGENT_MAP[selected].role}</span>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant">Owner: {AGENT_MAP[selected].owner}</span>
                    <Toggle checked={enabled[selected]} onChange={(v) => toggleAgent(selected, v)} label="Enable agent" />
                  </div>
                </div>
                <div className="flex items-center gap-gutter-sm font-mono text-mono-md text-on-surface-variant">
                  <Icon name="lock" className="text-label-lg" /> Scope: {AGENT_MAP[selected].scope}
                </div>
                {!enabled[selected] && (
                  <Badge tone="danger" className="self-start">
                    Kill-switch engaged — this agent's access is revoked, all other agents continue unaffected
                  </Badge>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Recent Handoffs</span>
          {HANDOFFS.map((h, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex items-start gap-gutter-sm p-gutter-sm rounded bg-surface border border-outline-variant">
              <div className="flex items-center gap-gutter-xs shrink-0 font-label text-label-sm">
                <Icon name={AGENT_MAP[h.from as AgentId].icon} className="text-headline-md text-primary" />
                <Icon name="arrow_forward" className="text-label-lg text-on-surface-variant/60" />
                <Icon name={AGENT_MAP[h.to as AgentId].icon} className="text-headline-md text-primary" />
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">{h.detail}</p>
            </motion.div>
          ))}
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <Icon name="verified_user" className="text-headline-md text-trusted" />
          <h2 className="font-headline text-headline-md text-on-surface">Why this matters</h2>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          Every action above traces to exactly one agent, one scope, and one owner — so when something goes wrong, you kill that agent's
          access in one click instead of trusting (or distrusting) the whole system. No agent here can act outside what it's listed as scoped to.
        </p>
        <div className="flex gap-gutter-sm">
          <Button variant="secondary" icon="description">
            Export Agent Registry
          </Button>
        </div>
      </Card>
    </PageTransition>
  )
}
