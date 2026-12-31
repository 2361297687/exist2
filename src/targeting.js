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
  ...new Set([
    ...parts.flatMap(([, , start, end]) => [start, end]),
    'skull',
    'sternum',
    'hand-1',
    'hand1',
    'toe-1',
    'toe1',
  ]),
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
    point('toe' + l.s, l.foot, -0.045, 0.144)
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

// Keep the cursor on the camera ray. A narrow margin beside the torso
// helps estimate height without moving the cursor to the bone.
const zones = [
  ...parts,
  ['neck', 0, 'collar', 'chin', 0.083],
  ['pelvis', 0, 'hip-1', 'hip1', 0.109],
  ...[-1, 1].map((s) => ['foot', s, 'foot' + s, 'toe' + s, 0.073]),
]
export const multipliers = {
  head: 3,
  neck: 2,
  chest: 1,
  abdomen: 0.85,
  pelvis: 0.8,
  upperArm: 0.55,
  forearm: 0.4,
  hand: 0.25,
  thigh: 0.7,
  shin: 0.5,
  foot: 0.3,
}

export function sightLine(cameraRay, enemies) {
  let choice,
    score = Infinity
  for (const a of enemies) {
    const rig = targets(a)
    if (!rig || cameraRay.distanceSqToPoint(rig.waist) > 3) continue
    for (const zone of zones) {
      const [part, , start, end, r] = zone
      if (!rig[end]) continue
      const d = cameraRay.distanceSqToSegment(rig[start], rig[end], closest, bone)
      const margin = part === 'chest' ? 0.035 : 0
      if (d > (r + margin) ** 2) continue
      const cost = (a.hp > 0 ? 0 : 2) + d / (r * r) + 0.0001 * cameraRay.origin.distanceTo(closest)
      if (cost < score) {
        score = cost
        choice = { a, zone, point: closest.clone() }
      }
    }
  }
  return choice
}

// Exact entry on the cylinder or either spherical cap. Distance to the
// centreline alone would misorder crossing limbs and cover at shallow angles.
const axis = new Vector3(),
  rel = new Vector3(),
  ribs = new Vector3()
function entry(ray, a, b, radius) {
  axis.subVectors(b, a)
  const length = axis.length()
  axis.normalize()
  rel.subVectors(ray.origin, a)
  const u = rel.dot(axis),
    v = ray.direction.dot(axis)
  const along = rel.dot(ray.direction),
    c = rel.lengthSq() - radius * radius
  const t = Math.max(0, Math.min(length, u))
  if (c + t * (t - 2 * u) <= 0) return 0
  const A = 1 - v * v,
    B = along - u * v,
    C = c - u * u
  const disc = B * B - A * C
  if (A > 1e-10 && disc >= 0) {
    const depth = (-B - Math.sqrt(disc)) / A
    const h = u + depth * v
    if (depth >= 0 && h >= 0 && h <= length) return depth
  }
  let first = Infinity
  for (const offset of [0, length]) {
    const near = along - offset * v
    const det = near * near - (c + offset * (offset - 2 * u))
    if (near <= 0 && det >= 0) first = Math.min(first, -near - Math.sqrt(det))
  }
  return first
}

export function bodyContacts(a, ray, limit) {
  const rig = targets(a)
  if (!rig) return []
  const contacts = []
  for (const [name, side, start, end, radius] of zones) {
    const from = rig[start],
      to = rig[end]
    if (!to) continue
    // Stop the rounded chest cap below the neck, including when bent.
    const cap = name === 'chest' && a.hp > 0 ? ribs.copy(to).lerp(from, 0.23) : to
    const depth = entry(ray, from, cap, radius)
    if (depth > limit) continue
    const point = ray.at(depth, new Vector3())
    let region = name,
      part = name
    if (name === 'chest') {
      axis.subVectors(to, from)
      const u = rel.subVectors(point, from).dot(axis) / axis.lengthSq()
      if (u < 0.1) region = 'pelvis'
      else if (u < 0.42) region = 'abdomen'
    }
    if (name === 'arm')
      region = start.startsWith('arm') ? 'upperArm' : start.startsWith('fore') ? 'forearm' : 'hand'
    if (name === 'leg') {
      region = start.startsWith('hip') ? 'thigh' : 'shin'
      if (region === 'shin' && point.distanceToSquared(to) < 0.012) region = 'foot'
    }
    // Map the anatomical damage zone to the existing skeleton solver.
    if (region === 'pelvis' || region === 'abdomen') part = 'abdomen'
    if (region === 'neck') part = 'head'
    if (region === 'foot') part = 'leg'
    contacts.push({ a, part, region, side, point, depth })
  }
  return contacts.sort((a, b) => a.depth - b.depth)
}

export function spreadAngle(p, w) {
  if (!w || w.melee) return 0
  const g = p.pose
  const speed = Math.hypot(g.vx, g.vz)
  const moving =
    speed < 0.12 ? 1 - 0.35 * Math.min(1, g.idle / 0.48) : speed < 2.3 ? 1.3 : speed < 4.1 ? 1.6 : 2.5
  const motion = p.grabbedBy ? 3 : Math.max(moving, 2 * (p.turnBlur || 0))
  // The intrinsic choke of a shotgun stays even with a steady grip.
  return w.spread * (w.pellets ? 1 : 0.52) * motion * (1 + 12 * p.climb)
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

// Unlike bullets, a shaft ends at the mesh tip. If the closest point on
// the infinite ray lies past it, use the distance from that endpoint.
const endPoint = new Vector3(),
  segment = new Vector3()
const low = new Vector3(),
  high = new Vector3()
export function toolContact(a, frame, radius) {
  const rig = a.rig
  function sweep(start, end, width) {
    ray.origin.copy(start)
    ray.direction.subVectors(end, start)
    const length = ray.direction.length()
    ray.direction.normalize()
    function touch(part, side, from, to, r) {
      let d = ray.distanceSqToSegment(from, to, closest, bone)
      if (d > (width + r) ** 2) return
      if (start.distanceToSquared(closest) > length * length) {
        segment.subVectors(to, from)
        const u = endPoint.subVectors(end, from).dot(segment) / (segment.lengthSq() || 1)
        bone.copy(from).addScaledVector(segment, Math.max(0, Math.min(1, u)))
        closest.copy(end)
        d = bone.distanceToSquared(end)
        if (d > (width + r) ** 2) return
      }
      if (part === 'chest' && bone.y < from.y + (to.y - from.y) * 0.36) part = 'abdomen'
      return { part, side, point: closest.clone().lerp(bone, width / (width + r)) }
    }
    if (!rig) {
      // Before the first draw there are no joint matrices yet.
      low.set(a.x, 0.86, a.z)
      high.set(a.x, 1.47, a.z)
      return touch('chest', 0, low, high, 0.23)
    }
    for (const [part, side, from, to, r] of parts) {
      const hit = touch(part, side, rig[from], rig[to], r)
      if (hit) return hit
    }
  }
  return (frame.edge && sweep(frame.tip, frame.edge, 0.105)) || sweep(frame.base, frame.tip, radius)
}
