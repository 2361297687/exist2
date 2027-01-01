import { impactFrame } from '../physics/impact.js'

// Only external forces modify the animated pose. A lethal zombie hit instead
// hands the last captured world-space skeleton to the articulated body.
export function applyImpact(actor, a) {
  if (a.monster && a.hp > 0 && a.wounds && !a.crawling && !a.recovery) {
    for (const { s, arm, fore } of actor.limbs) {
      const armDamage = a.wounds['arm' + s] || 0
      arm.rotateX(armDamage * 0.34)
      fore.rotateX(armDamage * 0.12)
      actor.body.rotateZ(s * (a.wounds['leg' + s] || 0) * 0.09)
    }
  }
  if (a.impact) {
    const p = impactFrame(a.impact).pose
    if (!p) return
    actor.body.rotateX(p.lean).rotateY(p.twist).rotateZ(p.bank)
    actor.head.rotateX(p.nod).rotateZ(p.tilt)
    for (const { s, arm, thigh, shin } of actor.limbs) {
      arm.rotateX(p['armX' + s]).rotateZ(p['armZ' + s])
      thigh.rotateX(p['thighX' + s]).rotateZ(p['thighZ' + s])
      shin.rotateX(p['shin' + s])
    }
  } else if (!a.monster && a.hp <= 0) {
    const fall = Math.min(1, a.dead * 3.5)
    actor.root.rotation.y = a.fall
    actor.pivot.rotation.x = (fall * Math.PI) / 2
    actor.pivot.position.y = 0.17 * fall
  } else if (!a.monster && a.hit) {
    const angle = a.fall - a.pose.hips
    const force = 0.17 * (a.hit / 0.55) ** 2 * (1 + (a.tackleHit?.strength ?? 0))
    actor.pivot.rotation.set(force * Math.cos(angle), 0, -force * Math.sin(angle))
  }
}
