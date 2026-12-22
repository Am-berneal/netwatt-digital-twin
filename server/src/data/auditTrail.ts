export const reviewItems = [
  { title: 'Batch-482 deferred 3 hours', body: 'into the 14:00 UTC solar window, cutting projected emissions by 41.6 kgCO2e.' },
  { title: 'B02-N03 & B02-N04 packing capped', body: 'at 76% while CRAH-04 return air remains above 22.0 °C.' },
  { title: 'GPU-03 excluded from consolidation', body: 'due to missing namespace labels under time-slicing.' },
]

export const notTestedItems = [
  { title: 'Hall C liquid CDU failover', body: 'has not been exercised under live AI training load.' },
  { title: 'Cross-hall pod migration', body: 'during peak utility tariff windows awaits SLA latency sign-off.' },
  { title: '15-minute PJM carbon feed', body: 'remains in staging; scheduler currently uses 60-minute intervals.' },
]

export const decisionEvents = [
  { time: '10:57:42 UTC', node: 'HALL-B · B02-N03', action: 'Pinned placement (CRAH-04 thermal guardrail)', tag: 'Guardrail', pct: 64 },
  { time: '10:54:18 UTC', node: 'HALL-B · B01-N01', action: 'Deferred Batch-482 to 14:00 UTC cleaner window', tag: 'Trusted', pct: 96 },
  { time: '10:49:05 UTC', node: 'HALL-B · GPU-03', action: 'Excluded from consolidation (time-slicing gap)', tag: 'Low', pct: 58 },
  { time: '10:41:30 UTC', node: 'HALL-A · A04-N08', action: 'Consolidated 4 idle inference replicas', tag: 'Trusted', pct: 98 },
  { time: '10:33:12 UTC', node: 'HALL-B · B01-N06', action: 'Balanced rack load across cold aisle 01', tag: 'High', pct: 92 },
]
