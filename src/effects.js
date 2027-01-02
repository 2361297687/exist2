import * as T from 'three'
import { group, decal, canvasMap, flat, PI } from './art.js'
import { WeaponAudio } from './modules/weapon/effects/WeaponAudio.js'
import { WeaponEffects } from './modules/weapon/effects/WeaponEffects.js'

// Long spray and little satellite drops share a single transparent decal.
const paint = canvasMap(256, 384, (c) => {
  for (let i = 0; i < 432; i++) {
    const a = Math.random() * 2 * PI,
      spread = Math.random() ** 0.7
    const x = 128 + Math.sin(a) * spread * 119,
      y = 196 + Math.cos(a) * spread * 171
    const r = 0.66 + Math.random() ** 3 * (1 - spread) ** 1.7 * 41
    c.fillStyle = i % 3 ? '#390814' : '#490b17'
    c.beginPath()
    c.ellipse(x, y, r * 0.74, r * (0.74 + Math.random() * 0.96), -0.44 * Math.sin(a), 0, 2 * PI)
    c.fill()
    if (r > 5) {
      c.strokeStyle = 'rgba(205,178,162,.39)'
      c.lineWidth = 1.25
      c.beginPath()
      c.arc(x, y, r * 0.687, -1.74, -1.4 + Math.random() * 0.89)
      c.stroke()
    }
  }
})
const gore = flat(0x500a14)
export class Effects {
  constructor(scene, ground) {
    this.root = group(scene)
    this.weaponFx = new WeaponEffects(scene, ground, this)
    this.active = []
    this.bits = []
    // Share one draw call across casings, sparks and blood droplets.
    this.debris = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1400)
    this.debris.frustumCulled = false
    this.debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.debris.count = 0
    this.root.add(this.debris)
    this.shake = 0
  }

  add(o, life, animate) {
    this.active.push({ o, life, animate, left: life })
  }

  bit(o, material, life, animate) {
    if (this.bits.length >= this.debris.instanceMatrix.count) this.bits.shift()
    this.bits.push({ o, material, life, age: 0, animate })
  }

  event(e) {
    const g = this.root
    if (e.type === 'hurt' && e.kind === 'tackle') this.shake = Math.max(this.shake, 0.14 * e.strength)
    this.weaponFx.event(e)
    if (e.type === 'spray') this.particles(e.point.x, e.point.z, e.angle, e.point.y, e.slope, 3)
    if (e.type === 'skid') {
      // Grow the mark from the actual touchdown to the moving waist.
      // The live endpoint includes wall contacts and follow-up shots.
      const mark = decal(g, paint, 0xffffff, e.x, 0.023, e.z, 1.48, 2.1, 0.92)
      mark.rotation.order = 'YXZ'
      mark.rotation.y = e.angle
      this.add(mark, 44, (t, age) => {
        mark.material.opacity = Math.min(0.96, t * 7)
        if (age >= 2) return
        const dx = e.waist.x - e.x,
          dz = e.waist.z - e.z
        const length = Math.hypot(dx, dz)
        mark.position.set(e.x + dx * 0.5, 0.023, e.z + dz * 0.5)
        if (length > 0.1) mark.rotation.y = Math.atan2(dx, dz)
        mark.scale.y = 2.1 + length
      })
    }
    if (e.type === 'blood') {
      this.particles(e.point.x, e.point.z, e.angle, e.point.y, e.slope)
      if (e.followup || e.skid) return
      const size = e.kill ? 3.23 : 1.49
      // Anchor the stain along the slide, even when a wall turns the landing.
      const slide = e.kill ? 0.72 * e.travel : 0
      const axis = e.angle + e.deflect
      const stain = decal(
        g,
        paint,
        0xffffff,
        e.x + Math.sin(e.angle) * slide + Math.sin(axis) * 0.48,
        0.023,
        e.z + Math.cos(e.angle) * slide + Math.cos(axis) * 0.48,
        size * 0.56,
        size,
        0.92,
      )
      stain.rotation.order = 'YXZ'
      stain.rotation.y = axis
      this.add(stain, 44, (t) => (stain.material.opacity = Math.min(0.96, t * 7)))
    }
  }

  particles(x, z, angle, height = 1.33, slope = 0, count = 20) {
    for (let i = 0; i < count; i++) {
      const v = Math.random() * 4 + 1.2,
        a = angle + (Math.random() - 0.5) * 1.49
      const r = 0.056 * Math.random() + 0.009
      const o = new T.Object3D()
      o.position.set(x, height, z)
      o.scale.set(r, r, 2.1 * r)
      o.rotation.y = a
      const dy = Math.random() * 3 + Math.max(-3, Math.min(3, slope * v))
      this.bit(o, gore, 6, (s) => {
        if (o.position.y > 0.031) {
          o.position.set(
            x + v * s * Math.sin(a),
            Math.max(0.029, height + dy * s - 11 * s * s),
            z + v * s * Math.cos(a),
          )
          if (o.position.y < 0.031) o.scale.y = 0.012
          else o.rotation.x = s * 7
        }
      })
    }
  }

  update(dt) {
    this.shake *= Math.exp(-dt * 29)
    this.weaponFx.update(dt)
    this.bits = this.bits.filter((b) => (b.age += dt) < b.life)
    this.debris.count = this.bits.length
    this.bits.forEach(({ o, material, age, animate }, i) => {
      animate(age)
      o.updateMatrix()
      this.debris.setMatrixAt(i, o.matrix)
      this.debris.setColorAt(i, material.color)
    })
    if (this.bits.length) {
      this.debris.instanceMatrix.needsUpdate = true
      this.debris.instanceColor.needsUpdate = true
    }
    this.active = this.active.filter((item) => {
      item.left -= dt
      if (item.left <= 0) {
        item.o.removeFromParent()
        if (item.o.material.transparent) item.o.material.dispose()
        return false
      }
      item.animate(item.left / item.life, item.life - item.left)
      return true
    })
  }
}

// Game sound effects use filtered noise, including the outdoor rain bed.
export class Sound {
  weaponAudio = new WeaponAudio(this)
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    if (!window.AudioContext) return
    const c = (this.ctx = new AudioContext())
    this.master = c.createGain()
    this.master.connect(c.destination)
    const buf = (this.buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate))
    const values = buf.getChannelData(0)
    for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1
    const src = c.createBufferSource()
    src.buffer = buf
    src.loop = true
    this.rain = c.createGain()
    this.rain.gain.value = 0
    const filter = c.createBiquadFilter()
    filter.frequency.value = 1800
    src.connect(filter).connect(this.rain).connect(this.master)
    src.start()
  }
  noise(freq, level, duration, delay = 0) {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime + delay
    const src = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      vol = c.createGain()
    src.buffer = this.buffer
    filter.frequency.value = freq
    filter.frequency.exponentialRampToValueAtTime(65, t + duration)
    vol.gain.setValueAtTime(level, t)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.connect(filter).connect(vol).connect(this.master)
    src.start(t, Math.random())
    src.stop(t + duration)
  }
  roar(strength) {
    const c = this.ctx
    if (!c) return
    // Irregular vocal-fold pulses excite three moving vocal tract resonances.
    // The breath layer is aperiodic. Limit simultaneous calls from a pack.
    if (c.currentTime < (this.nextRoar ?? 0)) return
    this.nextRoar = c.currentTime + 0.43
    const span = 0.74,
      start = c.currentTime
    const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * span), c.sampleRate)
    const data = buffer.getChannelData(0)
    let phase = 0,
      breath = 0
    for (let i = 0; i < data.length; i++) {
      const u = i / data.length
      phase += (69 + 68 * Math.sin(Math.PI * u) + 9 * Math.sin(49 * u) + Math.random() * 14) / c.sampleRate
      breath = breath * 0.69 + 0.31 * (Math.random() * 2 - 1)
      const voice = 2 * Math.exp(-10 * (phase % 1)) - 0.2
      data[i] =
        (voice * (0.67 + 0.28 * Math.sin(phase * Math.PI)) + 0.95 * breath) *
        Math.min(1, u * 14) *
        (1 - u ** 2)
    }
    const src = c.createBufferSource()
    src.buffer = buffer
    for (const [low, high, gain] of [
      [246, 516, 0.95],
      [692, 1070, 0.66],
      [1730, 2080, 0.37],
    ]) {
      const f = c.createBiquadFilter(),
        vol = c.createGain()
      f.type = 'bandpass'
      f.Q.value = 2.9
      f.frequency.setValueAtTime(low, start)
      f.frequency.linearRampToValueAtTime(high, start + 0.274)
      f.frequency.linearRampToValueAtTime(low, start + span)
      vol.gain.value = gain * strength * 0.91
      src.connect(f).connect(vol).connect(this.master)
    }
    src.start()
  }
  play({ type, weapon, kind, strength }) {
    if (type === 'roar') return this.roar(strength)
    if (weapon || type === 'equip') this.weaponAudio.play({ type, weapon, kind })
    if (type === 'grab') {
      this.noise(480, 0.22, 0.078)
      return this.noise(1240, 0.11, 0.068, 0.031)
    }
    if (type === 'swipe') {
      if (kind === 'bite') {
        this.noise(630, 0.29, 0.092)
        return this.noise(2130, 0.189, 0.053, 0.026)
      }
      return this.noise(kind === 'hammer' ? 388 : kind === 'tackle' ? 536 : 1420, 0.24, 0.153)
    }
    if (type === 'land')
      return this.noise(268 - 60 * strength, 0.32 + 0.44 * strength, 0.14 + 0.09 * strength)
    if (type === 'hurt' && kind === 'tackle') {
      this.noise(195, 1.1 * strength, 0.2)
      this.noise(2450, 0.33 * strength, 0.053, 0.018)
      return this.noise(660, 0.46 * strength, 0.1, 0.04)
    }
    if (type === 'door' || type === 'hurt') this.noise(375, 0.85, 0.64)
    if (type === 'blood') this.noise(980, 0.2, 0.31)
  }
  update(muted, outdoor, players = []) {
    if (!this.ctx) return
    this.weaponAudio.update(players)
    this.master.gain.setTargetAtTime(muted ? 0 : 0.68, this.ctx.currentTime, 0.04)
    this.rain.gain.setTargetAtTime(outdoor ? 0.068 : 0.009, this.ctx.currentTime, 0.2)
  }
}
