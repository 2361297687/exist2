export const defaults = Object.freeze({
  chunkCells: 14,
  cacheSize: 16,
  workPerFrame: 12,
  lookAhead: 5,
  directClearance: 0.28,
  smoothingClearance: 0.29,
})

export function settings(options) {
  const config = { ...defaults, ...options }
  for (const key of ['chunkCells', 'cacheSize', 'workPerFrame', 'lookAhead']) {
    if (!Number.isSafeInteger(config[key]) || config[key] < (key === 'lookAhead' ? 0 : 1))
      throw new RangeError('无效的寻路参数 ' + key)
  }
  if (config.chunkCells > 64) throw new RangeError('寻路区块边长不得超过 64 格')
  for (const key of ['directClearance', 'smoothingClearance'])
    if (!Number.isFinite(config[key]) || config[key] < 0) throw new RangeError('无效的寻路净距')
  return Object.freeze(config)
}
