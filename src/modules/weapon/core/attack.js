// Keep the source reference separate for attribution. Damage resolution never
// needs to look up the source's current equipment.
export function attackData(owner, spec, instance, origin, direction) {
  const point = (v) => Object.freeze({ x: v.x, y: v.y, z: v.z })
  return Object.freeze({
    instanceId: instance?.instanceId,
    weaponId: spec?.id,
    attackerId: owner.id,
    type: spec?.action,
    melee: !!spec?.melee,
    damage: spec?.damage,
    impulse: spec?.impulse ?? 0.74,
    lethalScale: spec?.lethalScale,
    penetration: spec?.penetration,
    effective: spec?.effective,
    range: spec?.range,
    remaining: spec?.remaining,
    pellets: spec?.pellets,
    muzzle: spec?.muzzle,
    heading: owner.angle,
    origin: origin && point(origin),
    direction: direction && point(direction),
  })
}
