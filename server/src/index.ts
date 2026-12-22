import express from 'express'
import cors from 'cors'
import { router } from './routes/index.js'
import { liveRouter } from './routes/live.js'

const app = express()
const PORT = Number(process.env.PORT ?? 4000)

app.use(cors())
app.use(express.json())

app.use('/api', router)
app.use('/api', liveRouter)

app.listen(PORT, () => {
  console.log(`netwatt-api listening on :${PORT}`)
  console.log(`  model service target: ${process.env.MODEL_SERVICE_URL ?? 'http://localhost:8000'}`)
})
