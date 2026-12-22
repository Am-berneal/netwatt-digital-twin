import { Router } from 'express'

export const liveRouter = Router()

function jitter(base: number, amplitude: number, decimals = 1) {
  const v = base + (Math.random() * 2 - 1) * amplitude
  const f = Math.pow(10, decimals)
  return Math.round(v * f) / f
}

// Server-Sent Events stream of simulated "live" facility telemetry — the
// backend's version of the same jitter the frontend already animates
// locally, so a real client can subscribe to one source of truth instead
// of each browser tab inventing its own random numbers.
liveRouter.get('/live', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  })

  const send = () => {
    const payload = {
      ts: new Date().toISOString(),
      pue: jitter(1.18, 0.06, 2),
      cue: jitter(0.24, 0.02, 2),
      coolingLoadKw: jitter(412, 18, 0),
      carbonIntensity: jitter(184, 14, 0),
    }
    res.write(`data: ${JSON.stringify(payload)}\n\n`)
  }

  send()
  const id = setInterval(send, 3000)
  req.on('close', () => clearInterval(id))
})
