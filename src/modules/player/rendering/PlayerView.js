// Only manage actors created by this view. The scene map also contains
// other roles whose lifetimes are independent of the local players.
export class PlayerView {
  constructor(create) {
    this.create = create
  }

  sync(system, actors) {
    if (this.system !== system) {
      for (const player of this.system?.players ?? []) {
        const controller = this.system.character(player)
        controller.renderer?.dispose()
        controller.renderer = null
        actors.delete(player)
      }
      this.system = system
    }
    for (const [slot, player] of system.players.entries()) {
      const controller = system.character(player)
      if (!controller.renderer) {
        controller.renderer = this.create(player, slot === 1, player.skin)
        actors.set(player, controller.renderer)
      }
      controller.renderer.advance(system.elapsed, 0)
    }
  }
}
