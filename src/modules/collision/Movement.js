// Resolve X before Z, allowing the unblocked axis to slide along a wall.
// Controllers consume the actual displacement for gait and recoil feedback.
export function slide(actor, dx, dz, solid) {
  if (!solid(actor.x + dx, actor.z)) actor.x += dx
  if (!solid(actor.x, actor.z + dz)) actor.z += dz
}
