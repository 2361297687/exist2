export function validate(w) {
  const fail = (field) => {
    throw new TypeError('无效武器配置 ' + w.id + ' · ' + field)
  }
  if (typeof w.id !== 'string' || !w.id.trim() || !w.clip) fail('id / clip')
  const positive = (fields) => {
    for (const k of fields) if (!Number.isFinite(w[k]) || w[k] <= 0) fail(k)
  }
  positive(['damage', 'impulse', 'delay'])
  if (w.action === 'fire') {
    positive(['effective', 'range', 'penetration', 'muzzle', 'capacity', 'reload'])
    if (w.effective >= w.range || !(w.remaining >= 0 && w.remaining <= 1) || !(w.spread >= 0))
      fail('range / spread')
    if (!Number.isInteger(w.capacity) || !w.reloadClip || w.reload <= (w.setup ?? 0.62)) fail('reload')
    if (w.pellets != null && (!Number.isInteger(w.pellets) || w.pellets < 1)) fail('pellets')
    if (w.tip?.length !== 3 || !w.tip.every(Number.isFinite)) fail('tip')
  } else {
    positive(['melee'])
    if (w.action === 'saw') {
      if (!w.activeClip) fail('activeClip')
    } else if (w.action === 'swing') {
      const { start, end, lock, unlock, release } = w.timing ?? {}
      if (!(0 <= lock && lock <= start && start < end && end <= unlock && unlock <= release && release <= 1))
        fail('timing')
      if (!(w.tool?.scale > 0 && w.tool.radius > 0 && w.swingWindow?.[0] < w.swingWindow?.[1])) fail('tool')
    } else fail('action')
  }
}
