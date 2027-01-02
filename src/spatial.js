export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angleTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
