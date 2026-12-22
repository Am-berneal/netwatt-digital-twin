export type AgentId = 'thermal' | 'carbon' | 'compliance' | 'capacity'

export const agentDefs: Record<AgentId, { name: string; role: string; owner: string; scope: string; icon: string; confidence: number }> = {
  thermal: { name: 'Thermal Guardrail Agent', role: 'Watches rack/CRAH telemetry, caps consolidation near thermal limits', owner: 'Facilities Eng · Hall B Shift Lead', scope: 'Read telemetry · Pin/cap placement · No power-off', icon: 'thermostat', confidence: 96 },
  carbon: { name: 'Carbon Scheduler Agent', role: 'Forecasts grid intensity, proposes deferral windows for queued batches', owner: 'Sustainability Ops', scope: 'Read grid API · Propose reschedule · Requires human apply', icon: 'eco', confidence: 91 },
  compliance: { name: 'Compliance Agent', role: 'Evaluates every consolidation run against policy thresholds before commit', owner: 'SRE Governance', scope: 'Read run plans · Halt on breach · No override', icon: 'fact_check', confidence: 99 },
  capacity: { name: 'Capacity Reclaim Agent', role: 'Finds idle GPU-equivalents fleet-wide and packs low-risk workloads', owner: 'Platform Capacity Team', scope: 'Read utilization · Suggest packing · Excludes low-confidence nodes', icon: 'donut_large', confidence: 88 },
}

export const handoffs = [
  { from: 'carbon', to: 'thermal', detail: '"Defer Batch-482 to 14:00 UTC" checked against current rack headroom before it is proposed.' },
  { from: 'thermal', to: 'compliance', detail: 'Pinned placement on B02-N03 submitted as a run plan for policy evaluation.' },
  { from: 'compliance', to: 'capacity', detail: 'RUN-1221-05 halted at Hall B R-14 → capacity agent re-scores reclaim pool excluding that rack.' },
  { from: 'capacity', to: 'carbon', detail: '148.4 GPU-equivalents reclaimed fed back as available headroom for the next forecast window.' },
]

// In-memory kill-switch state — resets on server restart. A real deployment
// would back this with a datastore and an audit-logged state transition.
const enabled: Record<AgentId, boolean> = { thermal: true, carbon: true, compliance: true, capacity: true }

export function getAgentState() {
  return (Object.keys(agentDefs) as AgentId[]).map((id) => ({ id, ...agentDefs[id], enabled: enabled[id] }))
}

export function setAgentEnabled(id: AgentId, value: boolean) {
  if (!(id in enabled)) return null
  enabled[id] = value
  return { id, enabled: enabled[id] }
}
