export const gpus = [
  { id: 'GPU-00', node: 'B01-N01', model: 'H100', powerW: 612, util: 91, trusted: true },
  { id: 'GPU-01', node: 'B01-N01', model: 'H100', powerW: 598, util: 88, trusted: true },
  { id: 'GPU-02', node: 'B01-N06', model: 'H100', powerW: 571, util: 79, trusted: true },
  { id: 'GPU-03', node: 'B02-N03', model: 'A100', powerW: 349, util: 64, trusted: false, issue: 'Missing namespace label under time-slicing' },
  { id: 'GPU-04', node: 'B02-N04', model: 'H100', powerW: 603, util: 85, trusted: true },
  { id: 'GPU-05', node: 'B02-N04', model: 'H100', powerW: 110, util: 12, trusted: false, issue: 'Stale MIG instance power counter' },
  { id: 'GPU-06', node: 'A04-N08', model: 'H100', powerW: 589, util: 82, trusted: true },
]
