export function applyImpact(actor, a) {
  if (a.hp <= 0) {
    const fall = Math.min(1, a.dead * 3.5)
    actor.root.rotation.y = a.fall
    actor.pivot.rotation.x = (fall * Math.PI) / 2
    actor.pivot.position.y = 0.17 * fall
  } else if (a.hit) {
    const angle = a.fall - a.pose.hips
    const force = 0.17 * (a.hit / 0.55) ** 2 * (1 + (a.tackleHit?.strength ?? 0))
    actor.pivot.rotation.set(force * Math.cos(angle), 0, -force * Math.sin(angle))
  }
}
