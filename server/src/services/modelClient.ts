import { simulateCarbonWindow } from '../data/carbonForecast.js'

const MODEL_SERVICE_URL = process.env.MODEL_SERVICE_URL ?? 'http://localhost:8000'
const TIMEOUT_MS = 1200

/**
 * Calls the model-service for a carbon-window prediction. If the service is
 * unreachable or slow (it's a separate container — it can be down, cold-starting,
 * or mid-deploy), falls back to the deterministic local formula so the API
 * never hard-fails just because the model tier is unavailable. The response
 * always reports which path produced the numbers, instead of silently hiding it.
 */
export async function predictCarbonWindow(hall: 'A' | 'B' | 'C', aggressiveness: number) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const resp = await fetch(`${MODEL_SERVICE_URL}/predict/carbon-window`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hall, aggressiveness }),
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!resp.ok) throw new Error(`model-service responded ${resp.status}`)
    const data = (await resp.json()) as Record<string, unknown>
    return { ...data, source: 'model-service' as const }
  } catch {
    clearTimeout(timer)
    return { ...simulateCarbonWindow(hall, aggressiveness), modelVersion: 'local-fallback', source: 'api-fallback' as const }
  }
}
