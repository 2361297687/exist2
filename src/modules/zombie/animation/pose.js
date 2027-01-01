import { impactFrame } from '../../physics/impact.js'
import { playLayers, resetPose } from '../../animation/index.js'
import { animationState } from './state.js'

export function applyZombiePose(actor, a, time) {
  resetPose(actor, a, a.pose.hips)
  const fallback = actor.library.get('biter').clips
  const clips = actor.library.get(actor.behavior)?.clips ?? fallback
  playLayers(actor, animationState(a, time, clips, fallback))
  if (a.hp > 0 && a.wounds && !a.crawling && !a.recovery) {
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
  }
}
