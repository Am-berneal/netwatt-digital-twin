export const strategies = [
  { name: 'Baseline', itKw: 1980, coolingKw: 700, deltaPct: 0 },
  { name: 'Naive-Optimized', itKw: 1840, coolingKw: 1070, deltaPct: 8.6 },
  { name: 'Cooling-Corrected', itKw: 1840, coolingKw: 300, deltaPct: -20.1 },
]

export const density = Array.from({ length: 24 }, (_, i) => {
  const base = [62, 71, 58, 80, 74, 66, 69, 77, 83, 61, 70, 75, 64, 94, 72, 59, 68, 73, 60, 78, 65, 82, 57, 76]
  return base[i] ?? 60
})

export const analyticsStats = {
  gpuUtilization: 84.2,
  pue: 1.16,
  wue: 0.38,
  gridCarbonIntensity: 132,
}
