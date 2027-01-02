import { loadWeaponModels } from './modules/weapon/rendering/gear.js'
import { PlayerView } from './modules/player/rendering/PlayerView.js'
import { ZombieView } from './modules/zombie/rendering/ZombieView.js'
import { CharacterAssets } from './characterRegistry.js'
import { PlayerRenderer } from './modules/player/rendering/PlayerRenderer.js'
import { ZombieRenderer } from './modules/zombie/rendering/ZombieRenderer.js'
import { createShadows } from './modules/character/rendering/shadow.js'
import { canvasMap, cloud, decal } from './art.js'
import { lamps } from './surfaces.js'
import * as T from 'three'
import { house, setLens, frameCamera } from './levels/nightService/house.js'
import { streets } from './levels/nightService/street.js'
import { rain, pavement } from './rain.js'
import { Effects } from './effects.js'
import { distance } from './spatial.js'
import { CoverSystem } from './modules/collision/CoverSystem.js'
import { sightLine } from './modules/combat/targeting.js'

export async function loadAssets() {
  const loader = new T.TextureLoader()
  const files = import.meta.glob(
    ['../assets/*.webp', '!../assets/people.webp', '!../assets/detail.webp', '!../assets/west.webp'],
    {
      eager: true,
      query: '?url',
      import: 'default',
    },
  )
  const library = new CharacterAssets(
    import.meta.glob(['./modules/player/models/*.glb', './modules/zombie/types/*/*.glb'], {
      eager: true,
      query: '?url',
      import: 'default',
    }),
  )
  const [textures] = await Promise.all([
    Promise.all(
      Object.entries(files).map(async ([path, url]) => {
        const file = path.split('/').pop().split('.')[0]
        const tex = await loader.loadAsync(url)
        tex.colorSpace = T.SRGBColorSpace
        tex.anisotropy = 4
        return [file, tex]
      }),
    ),
    library.load('survivor'),
    loadWeaponModels(),
    library.load('biter'),
  ])
  return { ...Object.fromEntries(textures), library }
}
export class View {
  constructor(canvas, textures) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.camera = new T.PerspectiveCamera(20, 1, 1, 145)
    const scene = (this.scene = new T.Scene())
    scene.background = new T.Color(0x0b0b13)
    const street = (this.street = new T.Scene())
    scene.add(street)
    const ground = (this.ground = pavement(scene, street))
    this.cover = new CoverSystem()
    this.house = house(scene, textures, this.cover)
    this.mapView = streets(street, textures, this.cover)
    this.rain = rain(scene)
    this.fx = new Effects(scene, ground)
    this.actors = new Map()
    this.library = textures.library
    const indoor = { x: 8, z: 1, power: 0.61 }
    const shadows = createShadows({
      canvasMap,
      cloud,
      decal,
      lamps,
      localLight: (a) => (a.x < 14 && a.z < 8 ? indoor : null),
    })
    const library = this.library
    this.playerView = new PlayerView(
      (a, second, skin) => new PlayerRenderer(scene, a, { library, shadows, second, skin }),
    )
    this.zombieView = new ZombieView(
      scene,
      (a, skin) => new ZombieRenderer(scene, a, { library, shadows, skin }),
    )
    this.crowd = this.zombieView.crowd
    this.focus = new T.Vector3()
    this.ray = new T.Raycaster()
    this.plane = new T.Plane(new T.Vector3(0, 1, 0), -1.19)
    scene.add(new T.HemisphereLight(0xfff4ea, 0x655c70, 1.22))
    const key = new T.DirectionalLight(0xffddbb, 1.25)
    key.position.set(1, 5, -3)
    scene.add(key)
    const rim = new T.DirectionalLight(0xbccfff, 2.75)
    rim.position.set(3, 1, -1)
    scene.add(rim)
    street.add(new T.HemisphereLight(0xd3ddff, 0x8b8399, 0.86))
    const hero = (this.hero = new T.PointLight(0xffd3a2, 2.2, 4, 1.4))
    scene.add(hero)
    this.playerZoom = 1
    this.quality = 1
    this.slowFrames = 0
    this.resize()
    window.addEventListener('resize', () => this.resize())
  }
  resize() {
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio * this.quality, 1.75, Math.sqrt(3200000 / innerWidth / innerHeight)),
    )
    this.renderer.setSize(innerWidth, innerHeight, false)
    this.reflectionAt = null
    setLens(this.camera, innerWidth / innerHeight)
  }
  screen({ x, y, z }, offset = 0) {
    const v = new T.Vector3(x, (y || 0) + offset, z).project(this.camera)
    return { x: (0.5 + v.x * 0.5) * innerWidth, y: (0.5 - v.y * 0.5) * innerHeight }
  }
  zoomAt(game, pointer, factor) {
    if (game.rangeTest && this.playerZoom === 1 && factor < 1) {
      this.rangeFocus = this.aimPoint(pointer)
    }
    this.playerZoom = Math.max(0.36, Math.min(1, this.playerZoom * factor))
  }
  aimPoint(pointer) {
    this.ray.setFromCamera(
      { x: (pointer.x * 2) / innerWidth - 1, y: 1 - (pointer.y * 2) / innerHeight },
      this.camera,
    )
    return this.ray.ray.intersectPlane(this.plane, new T.Vector3())
  }
  aim(p, pointer) {
    const v = this.aimPoint(pointer)
    if (!v || Math.hypot(v.x - p.x, v.z - p.z) < 0.125 * this.zoom) return p.angle
    return Math.atan2(v.x - p.x, v.z - p.z)
  }

  sight(p, pointer, queries) {
    const angle = this.aim(p, pointer)
    // Include the ground plane and all parts of leaning or falling bodies.
    const ray = this.ray.ray
    const limit =
      ray.direction.y < 0 ? Math.min(this.camera.far, (ray.origin.y + 3) / -ray.direction.y) : this.camera.far
    const focus = sightLine(ray, queries.along(ray, limit))
    if (!focus) return { angle }
    const { x, y, z } = focus.point
    const range = Math.max(0.18, Math.hypot(x - p.x, z - p.z))
    return { angle: Math.atan2(x - p.x, z - p.z), slope: (y - 1.38) / range, focus }
  }

  draw(game, dt, events = []) {
    const { scene, street, actors, camera, renderer, ground } = this
    const p = game.players[0],
      q = game.players[1] || p
    const outside = game.started
    // Lower the drawing buffer only when a device consistently misses 30 FPS.
    if (outside && dt > 0.034 && this.quality > 0.61) {
      this.slowFrames++
      if (this.slowFrames > 36) {
        this.quality -= 0.2
        this.slowFrames = 0
        this.resize()
      }
    } else if (dt < 0.029) this.slowFrames = Math.max(0, this.slowFrames - 2)
    this.playerView.sync(game.playerSystem, actors)
    this.zombieView.sync(game.zombies, actors, game.elapsed, game.playerSystem.weapons.shotRange + 4)
    this.house(game, dt)
    this.fx.update(dt)
    for (const e of events) this.fx.event(e)
    const k = this.fx.shake
    const target = new T.Vector3((p.x + q.x) / 2 + (outside ? 0.24 : 0.44), 0, (p.z + q.z) / 2 + 0.1)
    let zoom = p === q ? this.playerZoom : Math.max(1, 0.72 + distance(p, q) / 13)
    if (game.rangeTest && p === q) {
      // Frame the full shooting lane even on narrow screens. Wheel zoom
      // keeps the chosen point in view, including the farthest target.
      zoom *= Math.max(1, Math.min(1.24, 1.6 / camera.aspect))
      target.x += 6.05
      target.z += 6.45
      if (this.rangeFocus) target.lerp(this.rangeFocus, 1 - this.playerZoom)
    }
    if (game.elapsed === 0) {
      this.focus.copy(target)
      this.zoom = zoom
    }
    this.focus.lerp(target, 1 - Math.exp(-dt * 9))
    this.zoom += (zoom - this.zoom) * (1 - Math.exp(-dt * 6))
    const x = this.focus.x,
      z = this.focus.z
    frameCamera(camera, x + k * (Math.random() - 0.5), z + k * (Math.random() - 0.5), this.zoom)
    this.crowd.draw(actors, camera)
    this.hero.position.set(p.x - 0.3, 2.7, p.z - 0.86)
    if (this.mapView.sync(camera, game.players)) this.reflectionAt = null
    street.visible = outside
    ground.floor.visible = outside
    if (outside) {
      ground.uniforms.time.value = game.elapsed
      if (!this.reflectionAt || this.reflectionAt.distanceTo(camera.position) > 0.017) {
        ground.reflect(renderer, camera)
        this.reflectionAt = camera.position.clone()
      }
      this.rain(x, z, dt)
    } else this.rain(0, 0, 0)
    renderer.render(scene, camera)
  }
  reset() {
    this.mapView.clear()
    this.reflectionAt = null
    this.fx.update(100)
    this.rangeFocus = null
    this.playerZoom = 1
  }
}
