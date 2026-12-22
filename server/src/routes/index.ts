import { Router } from 'express'
import { overview } from '../data/overview.js'
import { carbonForecastSeries } from '../data/carbonForecast.js'
import { predictCarbonWindow } from '../services/modelClient.js'
import { gpus } from '../data/gpuTelemetry.js'
import { strategies, density, analyticsStats } from '../data/analytics.js'
import { capacityPool } from '../data/capacityPool.js'
import { complianceRuns, complianceThresholds } from '../data/compliance.js'
import { reviewItems, notTestedItems, decisionEvents } from '../data/auditTrail.js'
import { getAgentState, setAgentEnabled, handoffs, type AgentId } from '../data/agents.js'

export const router = Router()

router.get('/overview', (_req, res) => res.json(overview))

router.get('/carbon-forecast', (_req, res) => {
  res.json({ series: carbonForecastSeries, recommendedWindow: { start: '14:00', end: '17:00' }, batch: { id: 'BATCH-482', gpus: 64, model: 'H100' } })
})

router.post('/carbon-forecast/simulate', async (req, res) => {
  const hall = (req.body?.hall ?? 'B') as 'A' | 'B' | 'C'
  const aggressiveness = Number(req.body?.aggressiveness ?? 50)
  if (!['A', 'B', 'C'].includes(hall) || Number.isNaN(aggressiveness) || aggressiveness < 0 || aggressiveness > 100) {
    return res.status(400).json({ error: 'hall must be A|B|C and aggressiveness must be 0-100' })
  }
  res.json(await predictCarbonWindow(hall, aggressiveness))
})

router.get('/gpu-telemetry', (_req, res) => res.json({ gpus }))

router.get('/analytics', (_req, res) => res.json({ strategies, density, stats: analyticsStats }))

router.get('/capacity-pool', (_req, res) => res.json(capacityPool))

router.get('/compliance', (_req, res) => res.json({ runs: complianceRuns, thresholds: complianceThresholds }))

router.get('/audit-trail', (_req, res) => res.json({ review: reviewItems, notTested: notTestedItems, events: decisionEvents }))

router.get('/agents', (_req, res) => res.json({ agents: getAgentState(), handoffs }))

router.post('/agents/:id/toggle', (req, res) => {
  const id = req.params.id as AgentId
  const result = setAgentEnabled(id, Boolean(req.body?.enabled))
  if (!result) return res.status(404).json({ error: `unknown agent id "${id}"` })
  res.json(result)
})

router.get('/health', (_req, res) => res.json({ ok: true, service: 'netwatt-api' }))
