import { Ray, Vector3 } from 'three'

// Capsules are in the same world frame as the displayed skeleton, including
// shoulders turned during a swing and knees bent during a leap.
const parts = [
  ['head', 0, 'chin', 'crown', 0.112],
  ['chest', 0, 'waist', 'collar', 0.174],
  ...[-1, 1].flatMap((s) => [
    ['arm', s, 'arm' + s, 'fore' + s, 0.088],
    ['arm', s, 'fore' + s, 'hand' + s, 0.078],
    ['arm', s, 'hand' + s, 'fingers' + s, 0.069],
    ['leg', s, 'hip' + s, 'shin' + s, 0.107],
    ['leg', s, 'shin' + s, 'foot' + s, 0.089],
  ]),
]
const names = [
  ...new Set([...parts.flatMap(([, , start, end]) => [start, end]), 'skull', 'sternum', 'hand-1', 'hand1']),
]
export function capture(actor, rig) {
  // An actor re-entering the draw range has had its previous rig cleared.
  rig ??= Object.fromEntries(names.map((key) => [key, new Vector3()]))
  actor.root.updateMatrixWorld(true)
  const { pelvis, body, head, limbs } = actor
  function point(key, node, y = 0, z = 0) {
    rig[key].set(0, y, z).applyMatrix4(node.matrixWorld)
  }
  point('waist', pelvis, 0.04)
  point('collar', body, 0.398)
  point('sternum', body, 0.205, 0.123)
  point('skull', head, 0.154)
  point('chin', head, 0.107)
  point('crown', head, 0.193)
  for (const l of limbs) {
    point('hip' + l.s, l.thigh)
    for (const key of ['arm', 'fore', 'hand', 'shin', 'foot']) point(key + l.s, l[key])
    point('fingers' + l.s, l.hand, -0.112)
  }
  return rig
}
const closest = new Vector3(),
  bone = new Vector3(),
  ray = new Ray()

export function targets(a) {
  if (a.hp > 0) return a.rig
  return a.ragdoll?.falling ? a.ragdoll.targets : null
}

// Pick against the camera ray, then check the path FROM the shooter. A
// visible hand can be aimed at even when it overlaps its own torso.
export function sightLine(cameraRay, enemies) {
  let choice,
    score = Infinity
  for (const a of enemies) {
    const rig = targets(a)
    if (!rig || cameraRay.distanceSqToPoint(rig.waist) > 2.6) continue
    for (const zone of parts) {
      const [, , start, end, r] = zone
      const d = cameraRay.distanceSqToSegment(rig[start], rig[end], closest, bone)
      // Prefer live targets under the cursor. The muzzle ray still checks occlusion.
      const cost = (a.hp > 0 ? 0 : 1.2) + d / (r * r) + 0.0001 * cameraRay.origin.distanceTo(closest)
      if (d > r * r || cost >= score) continue
      score = cost
      choice = { a, zone, point: closest.clone() }
    }
  }
  return choice
}

export function shotContact(a, p, dx, dz, slope, sight) {
  const rig = targets(a)
  if (!rig) return null
  ray.origin.set(p.x, 1.38, p.z)
  ray.direction.set(dx, slope, dz).normalize()
  let contact,
    score = Infinity
  for (const zone of parts) {
    const [part, side, start, end, r] = zone
    const d = ray.distanceSqToSegment(rig[start], rig[end], closest, bone)
    if (d > r * r) continue
    const depth = (closest.x - p.x) * dx + (closest.z - p.z) * dz
    if (depth <= 0.015) continue
    const aimed = sight?.a === a && sight.zone === zone
    const cost = aimed ? -1 : depth - Math.sqrt(r * r - d)
    if (cost >= score) continue
    score = cost
    // Use the projected point on the moving torso, so a hunched or
    // sideways target keeps the same abdominal region as an upright one.
    const abdomen =
      part === 'chest' &&
      bone.distanceToSquared(rig.waist) < 0.36 ** 2 * rig.collar.distanceToSquared(rig.waist)
    contact = { part: abdomen ? 'abdomen' : part, side, depth, point: closest.clone(), slope }
  }
  return contact
}

// Recoil is a fraction of viewport height, independent of display resolution.
// The first round leaves before kick. Subsequent rounds use the displaced sight.
export function reticle(p, pointer, height) {
  return { x: pointer.x + height * p.drift, y: pointer.y - height * p.climb }
}
export function kick(p, w) {
  const amount = 0.009 + 0.016 * w.impulse
  p.climb = Math.min(0.067, p.climb + amount)
  p.drift = Math.max(-0.024, Math.min(0.024, p.drift + amount * (0.31 * Math.sin(p.ammo * 1.81) + 0.13)))
}
