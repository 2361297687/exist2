// Distances are metres on the XZ plane. Outside the last band, sleep.
export const defaultBands = Object.freeze(
  [
    { distance: 20, hz: 60 },
    { distance: 45, hz: 30 },
    { distance: 80, hz: 10 },
    { distance: 150, hz: 2 },
  ].map(Object.freeze),
)

export function entitySettings({ cellSize = 4, poolLimit = 256, bands = defaultBands } = {}) {
  if (!Number.isFinite(cellSize) || cellSize <= 0 || !Number.isSafeInteger(poolLimit) || poolLimit < 0)
    throw new RangeError('无效的实体网格或对象池设置')
  if (!Array.isArray(bands) || !bands.length) throw new RangeError('缺少模拟分级')
  let last = 0
  const levels = bands.map(({ distance, hz }) => {
    if (!Number.isFinite(distance) || distance <= last || !Number.isFinite(hz) || hz <= 0)
      throw new RangeError('模拟距离必须递增，更新频率必须为正数')
    last = distance
    return { squared: distance ** 2, interval: 1 / hz }
  })
  return { cellSize, poolLimit, levels }
}
