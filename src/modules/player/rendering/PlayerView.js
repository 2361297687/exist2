// Only manage actors created by this view. The scene map also contains
// other roles whose lifetimes are independent of the local players.
export class PlayerView {
  constructor(create) {
    this.create = create
    this.bound = new Map()
  }

  sync(system, actors) {
    for (const [player, controller] of this.bound) {
      if (system.players.includes(player)) continue
      controller.renderer?.dispose()
      controller.renderer = null
      actors.delete(player)
      this.bound.delete(player)
    }
    for (const [slot, player] of system.players.entries()) {
      const controller = system.character(player)
      if (!controller.renderer) {
        controller.renderer = this.create(player, slot === 1, player.skin)
        this.bound.set(player, controller)
        actors.set(player, controller.renderer)
      }
      controller.renderer.advance(system.elapsed, 0)
    }
  }
}
