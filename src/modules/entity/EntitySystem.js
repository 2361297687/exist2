import { entitySettings } from './settings/entitySettings.js'
import { EntityRegistry } from './EntityRegistry.js'
import { EntitySpatialIndex } from './EntitySpatialIndex.js'
import { SimulationLOD } from './SimulationLOD.js'
import { transition } from './EntityLifecycle.js'

export class EntitySystem {
  #registry
  #index
  #lod
  constructor(options) {
    const { cellSize, poolLimit, levels } = entitySettings(options)
    this.#registry = new EntityRegistry(poolLimit)
    this.#index = new EntitySpatialIndex(cellSize)
    this.#lod = new SimulationLOD(levels)
  }
  register(kind, actor, cleanup) {
    const record = this.#registry.add(kind, actor, cleanup)
    this.#index.sync(record)
    return record.id
  }
  idOf(actor) {
    return this.#registry.find(actor)?.id
  }
  get(id) {
    return this.#registry.find(id)?.actor
  }
  sync(ref) {
    const record = this.#registry.find(ref)
    if (record) this.#index.sync(record)
  }
  query(center, radius, kind, out = []) {
    return this.#index.query(center, radius, kind, out)
  }
  remove(ref) {
    const record = this.#registry.find(ref)
    if (!record) return false
    this.#index.remove(record)
    this.#registry.remove(record)
    return true
  }
  clear() {
    for (const id of [...this.#registry.records.keys()].reverse()) this.remove(id)
  }
  wake(ref) {
    const record = this.#registry.find(ref)
    if (record) transition(record, 0)
  }
  sleeping(ref) {
    return this.#registry.find(ref)?.sleeping ?? false
  }
  step(ref, dt, observers, priority = false, ranges) {
    const record = this.#registry.find(ref)
    if (!record || !(dt > 0 && Number.isFinite(dt))) return 0
    return this.#lod.step(record, dt, observers, priority, ranges)
  }
  get stats() {
    const { records, pool } = this.#registry
    let sleeping = 0
    for (const record of records.values()) if (record.sleeping) sleeping++
    return { total: records.size, sleeping, cells: this.#index.cells.size, pooled: pool.size }
  }
}
