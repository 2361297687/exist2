import * as T from 'three'
import { box, group, halo, glow, decal, canvasMap, cloud, flat, PI } from './art.js'
import { weapons } from './game.js'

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
  spark = flat(0xffcf8c),
  gore = flat(0x500a14)
export class Effects {
  constructor(scene, ground) {
    this.root = group(scene)
    this.ground = ground
    this.light = new T.PointLight(0xffb35f, 0, 4, 1.8)
    scene.add(this.light)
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
    if (e.type === 'clash')
      this.shake = Math.max(this.shake, e.weapon === 'Chainsaw' ? 0.019 : e.weapon === 'Bat' ? 0.069 : 0.072)
    if (e.type === 'shot' && !weapons[e.weapon].melee) {
      const dx = Math.sin(e.angle),
        dz = Math.cos(e.angle),
        { x, y: height, z } = e
      this.shake = e.weapon === 'Shotgun' ? 0.121 : 0.057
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
        this.add(o, 0.103, (t) => (o.material.opacity = 2.2 * t))
      }
      const shell = new T.Object3D()
      shell.scale.set(0.027, 0.09, 0.027)
      this.bit(shell, brass, 6, (s) => {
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
        this.add(smoke, 0.33 + Math.random() * 0.33, (t, s) => {
          const w = (1 - t) * 0.926 + 0.234
          smoke.scale.set(w, w, 1)
          smoke.position.set(x + dx * s * (1 + i * 0.5), height + s * 0.8, z + dz * s * (1 + i * 0.5))
          smoke.material.opacity = 0.17 * t
        })
      }
    }
    if (e.type === 'surface') this.surface(e)
    if (e.type === 'spray') this.particles(e.point.x, e.point.z, e.angle, e.point.y, e.slope, 3)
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
      this.add(
        tracer,
        w.pellets ? 0.047 : 0.038 + 0.024 * w.impulse,
        (t) => (tracer.material.opacity = brightness * t),
      )
    }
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

  surface({ material, point, normal, direction, mesh }) {
    const metal = material === 'metal' || material === 'car'
    const glass = material === 'glass'
    const wood = material === 'wood' || material === 'door'
    const ground = material === 'ground'
    const color = metal ? spark : glass ? shards : wood ? splinter : dust
    const p = point.clone().addScaledVector(normal, 0.009)
    const size = glass ? 0.31 : 0.089
    const mark = decal(this.root, glass ? fractured : hole, 0xffffff, p.x, p.y, p.z, size, size)
    mark.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal)
    if (mesh) mesh.attach(mark)
    // Cap both the number and lifetime of holes, including rapid fire.
    const marks = this.active.filter((m) => m.o.userData.hole && m.left > 0)
    if (marks.length >= 72) marks[0].left = 0
    mark.userData.hole = true
    this.add(mark, 32, (t) => (mark.material.opacity = Math.min(1, t * 8)))
    if (!glass && !metal) {
      const puff = glow(this.root, p.x, p.y, p.z, 0.33, 0.33, wood ? 0xb58862 : 0x9e9690, 0.35, cloud)
      this.add(puff, 0.32, (t, s) => {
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
      this.bit(o, color, metal ? 0.14 : 0.48, (s) => {
        o.position.copy(p).addScaledVector(v, s)
        o.position.y -= 8 * s * s
        if (o.position.y < 0) o.scale.setScalar(0)
      })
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
    this.light.intensity *= Math.exp(-dt * 34)
    this.ground.uniforms.flash.value.z *= Math.exp(-dt * 28)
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
    if (type === 'reload') {
      if (kind === 'round') return this.noise(weapon === 'Revolver' ? 4760 : 2630, 0.163, 0.064)
      if (kind === 'open') return this.noise(1530, 0.24, 0.13)
      this.noise(kind === 'seat' ? 761 : 3250, 0.37, 0.102)
      return this.noise(4370, 0.215, 0.08, 0.064)
    }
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
    if (type === 'clash') {
      if (weapon === 'Chainsaw') return this.noise(1880, 0.22, 0.088)
      if (kind === 'wall') return this.noise(weapon === 'Bat' ? 760 : 3100, 0.5, 0.114)
      if (weapon === 'Bat') {
        this.noise(1670, 0.33, 0.044)
        return this.noise(215, 1.04, 0.215, 0.008)
      }
      this.noise(183, 0.7, 0.16)
      return this.noise(1220, 0.26, 0.071)
    }
    if (type === 'shot') {
      if (weapons[weapon].melee) return this.noise(weapon === 'Bat' ? 950 : 660, 0.29, 0.154)
      this.noise(4800, 0.56, 0.19)
      this.noise(340, 1.9, weapon === 'Shotgun' ? 0.72 : 0.49)
      this.noise(1500, 0.13, 0.45, 0.076)
      if (weapon === 'Shotgun') this.noise(4100, 0.27, 0.135, 0.37)
    }
    if (type === 'hurt' && kind === 'tackle') {
      this.noise(195, 1.1 * strength, 0.2)
      this.noise(2450, 0.33 * strength, 0.053, 0.018)
      return this.noise(660, 0.46 * strength, 0.1, 0.04)
    }
    if (type === 'door' || type === 'hurt') this.noise(375, 0.85, 0.64)
    if (type === 'equip') {
      this.noise(3200, 0.27, 0.122)
      this.noise(4700, 0.25, 0.153, 0.25)
    }
    if (type === 'blood') this.noise(980, 0.2, 0.31)
  }
  motor(rev, contact) {
    const c = this.ctx
    if (!this.engine) {
      if (!rev) return
      const source = c.createOscillator(),
        filter = c.createBiquadFilter(),
        gain = c.createGain()
      source.type = 'sawtooth'
      gain.gain.value = 0
      source.connect(filter).connect(gain).connect(this.master)
      source.start()
      this.engine = { source, filter, gain }
    }
    const { source, filter, gain } = this.engine
    const t = c.currentTime
    // The motor slows under load. Both the pitch and the chain vibration
    // follow the same throttle state, including the coast after releasing.
    source.frequency.setTargetAtTime(52 + rev * (contact ? 70 : 114) + 5 * Math.sin(t * 29), t, 0.025)
    filter.frequency.setTargetAtTime(contact ? 1280 : 600 + rev * 1150, t, 0.021)
    gain.gain.setTargetAtTime(rev * (contact ? 0.21 : 0.122), t, 0.018)
  }
  update(muted, outdoor, players = []) {
    if (!this.ctx) return
    const saw = players.find((p) => p.hp > 0 && p.weapon === 'Chainsaw')?.saw
    this.motor(saw?.rev ?? 0, saw?.contact > 0)
    this.master.gain.setTargetAtTime(muted ? 0 : 0.68, this.ctx.currentTime, 0.04)
    this.rain.gain.setTargetAtTime(outdoor ? 0.068 : 0.009, this.ctx.currentTime, 0.2)
  }
}
