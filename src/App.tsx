import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Hero } from './pages/Hero'
import { Overview } from './pages/Overview'
import { CarbonForecast } from './pages/CarbonForecast'
import { GpuTelemetry } from './pages/GpuTelemetry'
import { Analytics } from './pages/Analytics'
import { CapacityPool } from './pages/CapacityPool'
import { Compliance } from './pages/Compliance'
import { AuditTrail } from './pages/AuditTrail'
import { Assistant } from './pages/Assistant'
import { Agents } from './pages/Agents'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/carbon-forecast" element={<CarbonForecast />} />
        <Route path="/gpu-telemetry" element={<GpuTelemetry />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/capacity-pool" element={<CapacityPool />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/audit-trail" element={<AuditTrail />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/agents" element={<Agents />} />
      </Routes>
    </Layout>
  )
}
