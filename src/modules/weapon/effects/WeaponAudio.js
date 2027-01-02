import { weapons } from '../registry.js'

export class WeaponAudio {
  constructor(output) {
    this.output = output
  }
  play({ type, weapon, kind }) {
    const w = weapons[weapon]
    if (type === 'reload') {
      if (kind === 'round') return this.output.noise(w.feed === 'cylinder' ? 4760 : 2630, 0.163, 0.064)
      if (kind === 'open') return this.output.noise(1530, 0.24, 0.13)
      this.output.noise(kind === 'seat' ? 761 : 3250, 0.37, 0.102)
      return this.output.noise(4370, 0.215, 0.08, 0.064)
    }
    if (type === 'clash') {
      if (w.action === 'saw') return this.output.noise(1880, 0.22, 0.088)
      if (kind === 'wall') return this.output.noise(w.blunt ? 760 : 3100, 0.5, 0.114)
      if (w.blunt) {
        this.output.noise(1670, 0.33, 0.044)
        return this.output.noise(215, 1.04, 0.215, 0.008)
      }
      this.output.noise(183, 0.7, 0.16)
      return this.output.noise(1220, 0.26, 0.071)
    }
    if (type === 'shot') {
      if (w.melee) return this.output.noise(w.blunt ? 950 : 660, 0.29, 0.154)
      this.output.noise(4800, 0.56, 0.19)
      this.output.noise(340, 1.9, w.feed === 'shell' ? 0.72 : 0.49)
      this.output.noise(1500, 0.13, 0.45, 0.076)
      if (w.feed === 'shell') this.output.noise(4100, 0.27, 0.135, 0.37)
    }
    if (type === 'equip') {
      this.output.noise(3200, 0.27, 0.122)
      this.output.noise(4700, 0.25, 0.153, 0.25)
    }
  }
  motor(rev, contact) {
    const c = this.output.ctx
    if (!this.engine) {
      if (!rev) return
      const source = c.createOscillator(),
        filter = c.createBiquadFilter(),
        gain = c.createGain()
      source.type = 'sawtooth'
      gain.gain.value = 0
      source.connect(filter).connect(gain).connect(this.output.master)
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

  update(players) {
    const saw = players.find((p) => p.hp > 0 && weapons[p.weapon]?.action === 'saw')?.saw
    this.motor(saw?.rev ?? 0, saw?.contact > 0)
  }
}
