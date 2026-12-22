// Thin fetch wrapper for the NetWatt backend. The app is designed to run
// fully standalone (all pages ship with real fixture data as a fallback),
// so every call here degrades gracefully instead of throwing when the API
// or model-service containers aren't running — useful for a quick demo
// without `docker compose up`, and resilient if a dependency is down.

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
const TIMEOUT_MS = 2500

export type ApiResult<T> = { data: T; source: 'api' | 'fallback' }

export async function apiGet<T>(path: string, fallback: T): Promise<ApiResult<T>> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    const resp = await fetch(`${API_BASE}${path}`, { signal: controller.signal })
    clearTimeout(timer)
    if (!resp.ok) throw new Error(`${resp.status}`)
    return { data: (await resp.json()) as T, source: 'api' }
  } catch {
    return { data: fallback, source: 'fallback' }
  }
}

export async function apiPost<T>(path: string, body: unknown, fallback: T): Promise<ApiResult<T>> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    const resp = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!resp.ok) throw new Error(`${resp.status}`)
    return { data: (await resp.json()) as T, source: 'api' }
  } catch {
    return { data: fallback, source: 'fallback' }
  }
}
