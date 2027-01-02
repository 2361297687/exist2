import * as T from 'three'
import { box, halo, glow, decal, canvasMap, cloud, flat, PI } from '../../../art.js'
import { weapons } from '../registry.js'

const hole = canvasMap(64, 64, (c) => {
  const ring = c.createRadialGradient(32, 32, 2, 32, 32, 32)
  ring.addColorStop(0, '#050307')
  ring.addColorStop(0.34, '#151114')
  ring.addColorStop(0.41, '#a39684')
  ring.addColorStop(0.52, '#544c45')
  ring.addColorStop(1, 'rgba(23,17,13,0)')
  c.fillStyle = ring
  c.fillRect(0, 0, 64, 64)
})
const fractured = canvasMap(128, 128, (c) => {
  c.drawImage(hole.image, 43, 43, 42, 42)
  c.translate(64, 64)
  c.strokeStyle = 'rgba(201,227,255,0.83)'
  for (let i = 0; i < 13; i++) {
    c.rotate((2 * Math.PI) / 13)
    c.beginPath()
    c.moveTo(6, 0)
    c.lineTo(18, 4)
    c.lineTo(28, -3)
    c.lineTo(34 + 26 * Math.random(), 5)
    c.moveTo(18, 4)
    c.lineTo(25, 14)
    c.stroke()
  }
})
const dust = flat(0x948777),
  shards = flat(0xa3cae7),
  splinter = flat(0xb48351)
const brass = flat(0xd7924e),
  spark = flat(0xffcf8c)

// Share the scene's decal lifetime and instanced debris budget.
export class WeaponEffects {
  constructor(scene, ground, fx) {
    this.fx = fx
    this.ground = ground
    this.light = new T.PointLight(0xffb35f, 0, 4, 1.8)
    scene.add(this.light)
  }
  update(dt) {
    this.light.intensity *= Math.exp(-dt * 34)
    this.ground.uniforms.flash.value.z *= Math.exp(-dt * 28)
  }
  event(e) {
    const g = this.fx.root
    if (e.type === 'clash') this.fx.shake = Math.max(this.fx.shake, weapons[e.weapon].shake ?? 0.072)
    if (e.type === 'shot' && !weapons[e.weapon].melee) {
      const dx = Math.sin(e.angle),
        dz = Math.cos(e.angle),
        { x, y: height, z } = e
      this.fx.shake = weapons[e.weapon].shake ?? 0.057
      this.light.position.set(x, height, z)
      this.light.intensity = 11
      this.ground.uniforms.flash.value.set(x, z, 1)
      for (const [w, h, c] of [
        [3.3, 2.63, 0xff8727],
        [1.62, 0.921, 0xffc861],
        [0.712, 0.331, 0xfff7bd],
      ]) {
        const o = glow(g, x, height, z, w, h, c, 1.7, halo)
        o.material.rotation = Math.atan2((dx - dz) * 0.74, dx + dz)
        this.fx.add(o, 0.103, (t) => (o.material.opacity = 2.2 * t))
      }
      const shell = new T.Object3D()
      shell.scale.set(0.027, 0.09, 0.027)
      this.fx.bit(shell, brass, 6, (s) => {
        const a = Math.min(0.61, s)
        shell.position.set(
          e.x - dz * a * 1.69,
          Math.max(0.026, 1.28 + a * 2.71 - a * a * 8.38),
          e.z + dx * a * 1.69,
        )
        shell.rotation.z = a >= 0.61 ? PI / 2 : a * 21
        shell.rotation.y = e.angle + a * 13
      })
      for (let i = 0; i < 5; i++) {
        const smoke = glow(g, x, height, z, 0.5, 0.5, 0xb5bdcc, 0.19, cloud)
        this.fx.add(smoke, 0.33 + Math.random() * 0.33, (t, s) => {
          const w = (1 - t) * 0.926 + 0.234
          smoke.scale.set(w, w, 1)
          smoke.position.set(x + dx * s * (1 + i * 0.5), height + s * 0.8, z + dz * s * (1 + i * 0.5))
          smoke.material.opacity = 0.17 * t
        })
      }
    }
    if (e.type === 'surface') this.surface(e)
    if (e.type === 'trail' && e.reach > 0.01) {
      const len = e.reach
      const w = weapons[e.weapon]
      const width = w.pellets ? 0.006 : 0.006 + 0.008 * w.impulse
      const tracer = box(
        g,
        new T.MeshBasicMaterial({ color: 0xffde99, transparent: true, depthWrite: false }),
        e.x + (e.dx * len) / 2,
        e.y + (e.slope * len) / 2,
        e.z + (e.dz * len) / 2,
        width,
        width,
        len * Math.hypot(1, e.slope),
      )
      tracer.rotation.set(-Math.atan(e.slope), Math.atan2(e.dx, e.dz), 0, 'YXZ')
      const brightness = w.pellets ? 0.29 : 0.33 + 0.26 * w.impulse
      tracer.material.opacity = brightness
      this.fx.add(
        tracer,
        w.pellets ? 0.047 : 0.038 + 0.024 * w.impulse,
        (t) => (tracer.material.opacity = brightness * t),
      )
    }
  }
  surface({ material, point, normal, direction, mesh }) {
    const metal = material === 'metal' || material === 'car'
    const glass = material === 'glass'
    const wood = material === 'wood' || material === 'door'
    const ground = material === 'ground'
    const color = metal ? spark : glass ? shards : wood ? splinter : dust
    const p = point.clone().addScaledVector(normal, 0.009)
    const size = glass ? 0.31 : 0.089
    const mark = decal(this.fx.root, glass ? fractured : hole, 0xffffff, p.x, p.y, p.z, size, size)
    mark.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal)
    if (mesh) mesh.attach(mark)
    // Cap both the number and lifetime of holes, including rapid fire.
    const marks = this.fx.active.filter((m) => m.o.userData.hole && m.left > 0)
    if (marks.length >= 72) marks[0].left = 0
    mark.userData.hole = true
    this.fx.add(mark, 32, (t) => (mark.material.opacity = Math.min(1, t * 8)))
    if (!glass && !metal) {
      const puff = glow(this.fx.root, p.x, p.y, p.z, 0.33, 0.33, wood ? 0xb58862 : 0x9e9690, 0.35, cloud)
      this.fx.add(puff, 0.32, (t, s) => {
        puff.position.copy(p).addScaledVector(ground ? direction : normal, 0.7 * s)
        puff.position.y = Math.max(0.03, p.y + s * 0.48)
        puff.scale.setScalar(0.25 + 1.9 * s)
        puff.material.opacity = 0.38 * t
      })
    }
    for (let i = 0; i < (glass ? 11 : 6); i++) {
      const v = direction
        .clone()
        .reflect(normal)
        .multiplyScalar(ground ? 2.6 : 1.2)
      v.addScaledVector(normal, Math.random() * 2)
      v.x += Math.random() * 2 - 1
      v.z += Math.random() * 2 - 1
      v.y += Math.random() * 2
      if (metal) v.multiplyScalar(1.75)
      const o = new T.Object3D()
      o.scale.set(0.012, glass ? 0.035 : 0.014, metal ? 0.09 : 0.044)
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v.clone().normalize())
      this.fx.bit(o, color, metal ? 0.14 : 0.48, (s) => {
        o.position.copy(p).addScaledVector(v, s)
        o.position.y -= 8 * s * s
        if (o.position.y < 0) o.scale.setScalar(0)
      })
    }
  }
}
