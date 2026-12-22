export const complianceRuns = [
  { id: 'RUN-1221-06', time: '10:54 UTC', scope: 'Hall A · Rack R-04', density: 36.4, temp: 23.8, pass: true },
  { id: 'RUN-1221-05', time: '10:38 UTC', scope: 'Hall B · Rack R-14', density: 45.8, temp: 28.4, pass: false, node: 'HALL-B · B01-N01', zone: 'CRAH-04 Zone' },
  { id: 'RUN-1221-04', time: '10:15 UTC', scope: 'Hall B · Rack R-08', density: 39.1, temp: 24.9, pass: true },
  { id: 'RUN-1221-03', time: '09:52 UTC', scope: 'Hall C · Rack R-03', density: 34.8, temp: 22.6, pass: true },
  { id: 'RUN-1221-02', time: '09:30 UTC', scope: 'Hall A · Rack R-02', density: 37.5, temp: 24.2, pass: true },
  { id: 'RUN-1221-01', time: '09:05 UTC', scope: 'Hall B · Rack R-01', density: 35.2, temp: 23.1, pass: true },
]

export const complianceThresholds = {
  maxRackPowerDensityKw: 42.0,
  inletAirTempCeilingC: 27.0,
  crahHeadroomPct: 15.0,
}
