// Offline bake. The exported skin uses standard glTF textures and one material.
import * as T from 'three'

// Tailor emits independent indexed strips, even for garments sharing a tile.
// Unwrap around the circumference to avoid mirrored sleeves and stretched seams.
export function garmentUVs(geometry) {
  const ix = geometry.index.array,
    { surface, position } = geometry.attributes
  const coords = []
  const parts = []
  let last = -1,
    coat = false
  for (let n = 0; n < ix.length; n += 3) {
    if (ix[n] > last) parts.push({ first: ix[n], width: ix[n + 2] - ix[n] })
    last = Math.max(last, ix[n], ix[n + 1], ix[n + 2])
  }
  for (const [k, { first, width }] of parts.entries()) {
    const end = parts[k + 1]?.first ?? position.count
    const tile = surface.getX(first)
    const jacket = tile === 3 || tile === 4 || tile === 6
    const panel = jacket && !coat
    coat ||= panel
    if (width <= 10 || !(jacket || tile === 5 || tile === 12 || tile === 13)) continue
    const rows = (end - first) / width
    const startY = position.getY(first)
    const length = position.getY(end - width) - startY
    for (let j = first; j < end; j++) {
      const row = Math.floor((j - first) / width)
      const f = row / (rows - 1)
      const t =
        jacket && length > 0.45
          ? (0.73 * (position.getY(first + row * width) - startY)) / length + 0.27 * f
          : f
      coords[j] = {
        panel,
        u: 0.012 + (0.976 * ((j - first) % width)) / (width - 1),
        v: 0.012 + 0.976 * (1 - t),
      }
    }
  }
  return coords
}

// Paint in panel space. The opening, seams and pocket flaps also feed the
// relief map so they respond to light when the torso turns.
export function tailorPanel(ctx, x, y, size, infected) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 1000, size / 1000)
  ctx.beginPath()
  ctx.rect(0, 0, 1000, 1000)
  ctx.clip()
  const line = (points, color, width, dash = []) => {
    ctx.beginPath()
    points.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)))
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  const seam = (points) => {
    line(points, '#150e0877', 7)
    line(points, '#eadcbc60', 2, [5, 4])
  }
  for (const side of [-1, 1]) {
    const px = (v) => 500 + v * side
    seam([
      [px(158), 4],
      [px(218), 184],
      [px(232), 380],
      [px(243), 975],
    ])
    seam([
      [px(15), 226],
      [px(192), 205],
    ])
    const pocket = [
      [px(46), 355],
      [px(154), 344],
      [px(155), 495],
      [px(101), 514],
      [px(46), 497],
      [px(46), 355],
    ]
    seam(pocket)
    line(
      [
        [px(46), 398],
        [px(102), 411],
        [px(154), 395],
      ],
      '#100d09a0',
      10,
    )
    seam([
      [px(46), 393],
      [px(102), 405],
      [px(154), 390],
    ])
    const zip = [
      [px(113), 618],
      [px(72), 807],
    ]
    line(zip, '#2a1b12a3', 15)
    line(zip, '#d6c09290', 4, [3, 4])
    seam([
      [px(16), 242],
      [px(16), 978],
    ])
  }
  seam([
    [0, 954],
    [1000, 954],
  ])
  seam([
    [0, 964],
    [1000, 964],
  ])
  line(
    [
      [500, 160],
      [500, 990],
    ],
    '#201914c0',
    19,
  )
  if (infected) {
    line(
      [
        [505, 178],
        [505, 990],
      ],
      '#807465bb',
      9,
    )
    for (const y of [325, 477, 760, 921]) {
      ctx.fillStyle = '#231b17'
      ctx.beginPath()
      ctx.arc(504, y, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#b0a58a'
      ctx.beginPath()
      ctx.arc(505, y - 3, 6, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    line(
      [
        [500, 202],
        [500, 982],
      ],
      '#c6baa5a3',
      7,
      [3, 4],
    )
    ctx.fillStyle = '#4a4435'
    ctx.fillRect(491, 223, 18, 52)
    ctx.strokeStyle = '#aa9c7b'
    ctx.setLineDash([])
    ctx.lineWidth = 3
    ctx.strokeRect(493, 227, 14, 42)
  }
  ctx.restore()
}

function layer(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d', { willReadFrequently: true })
}

// A compact height field from the registered pigment, plus broad wear.
// Keep the eye sockets and folds dark without baking a light direction.
export function finishMaps(canvas, tiles, span, infected) {
  const base = canvas.getContext('2d'),
    N = canvas.width
  const data = base.getImageData(0, 0, N, N)
  const normal = layer(N / 2),
    packed = layer(N / 4)
  const normals = normal.createImageData(N / 2, N / 2),
    masks = packed.createImageData(N / 4, N / 4)
  const rgb = data.data
  const height = new Float32Array(N * N)
  const bright = (i) => (rgb[i] + 2 * rgb[i + 1] + rgb[i + 2]) * 0.25
  for (let j = 0; j < height.length; j++) height[j] = bright(j * 4)
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const bell = (x) => Math.exp(-x * x)
  const smooth = T.MathUtils.smoothstep
  const { sin, cos } = Math
  let seed = 1729
  const grain = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
  for (const [tile, { left, top }] of tiles) {
    const panel = tile === 14
    const coat = tile === 3 || tile === 4 || tile === 6 || panel
    const skin = tile <= 2 || tile === 10
    const fabric = coat || tile === 12 || tile === 5 || tile === 13
    const rough = skin
      ? 0.64
      : tile === 7
        ? 0.49
        : tile === 9
          ? 0.48
          : tile === 13
            ? 0.96
            : tile === 12
              ? 0.84
              : 0.79
    const detail = skin ? 0.56 : tile === 13 ? 0.95 : tile === 7 ? 0.9 : 0.74
    for (let y = top - 4; y < top + span + 4; y++)
      for (let x = left - 4; x < left + span + 4; x++) {
        const u = (x - left) / span,
          v = (y - top) / span
        const j = x + y * N,
          i = 4 * j
        const h = height[j]
        const near = (height[j - 3] + height[j + 3] + height[j + 3 * N] + height[j - 3 * N]) * 0.25
        const noise = grain()
        const thread = fabric ? sin(x * 1.91 + y * 0.24) * cos(y * 1.76 - x * 0.17) : 0
        const contrast = (h - near) * detail
        let tone = 1,
          stain = 0,
          gloss = 0
        if (tile <= 2) {
          const eye = bell((Math.abs(u - 0.5) - 0.101) / 0.045) * bell((v - 0.527) / 0.024)
          const lip = bell((u - 0.5) / 0.099) * bell((v - 0.796) / 0.035)
          gloss = 0.126 * eye + 0.21 * lip + 0.071 * bell((u - 0.5) / 0.062) * bell((v - 0.638) / 0.084)
          tone += 0.35 * eye
          if (infected)
            stain =
              0.63 * bell((u - 0.504) / 0.144) * bell((v - 0.818) / 0.112) * clamp(1.5 - h / 90 + noise * 0.8)
        }
        if (tile === 13) tone = 1.1 + 0.11 * sin(x * 0.91) + 0.064 * cos(x * 0.91 + y * 0.55)
        if (tile === 12) {
          const wear = bell((u - 0.5) / 0.165) * bell((v - 0.57) / 0.154)
          tone += 0.28 * wear - 0.24 * smooth(v, 0.82, 0.97)
          const seam = bell((Math.abs(u - 0.5) - 0.251) / 0.007)
          tone += seam * (sin(y * 0.61) > 0.08 ? 0.46 : -0.35)
        }
        if (coat) {
          const crease = v + 0.027 * sin(9 * u + 2 * v) + 0.014 * cos(19 * u - 6 * v)
          const folds = sin(crease * 76) + 0.49 * sin(crease * 133 + u * 8)
          const stress = panel
            ? bell((v - 0.698) / 0.192)
            : bell((v - 0.558) / 0.14) + 0.68 * bell((v - 0.886) / 0.07)
          tone += folds * stress * 0.111
          if (infected) {
            tone *= 1.23
            const speckle = clamp(0.49 + noise * 0.83 + (95 - h) / 81 + 0.16 * sin(x * 0.26) * sin(y * 0.22))
            const blotch = panel
              ? bell((u - 0.498) / 0.112) * bell((v - 0.211) / 0.209) +
                0.66 * bell((u - 0.398) / 0.043) * bell((v - 0.431) / 0.125)
              : 0.53 * bell((v - 0.942) / 0.131)
            stain = clamp(blotch * (0.38 + speckle))
            gloss = 0.21 * stain
          }
        }
        const dirt = tile === 9 ? 0 : noise * (skin ? 4 : 5) + thread * 6
        const value = contrast + dirt
        const warm = tile === 1 ? -0.035 : 0
        rgb[i] = rgb[i] * tone * (1 + warm - 0.26 * stain) + value + stain * 13
        rgb[i + 1] = rgb[i + 1] * tone * (1 - 0.75 * stain) + value
        rgb[i + 2] = rgb[i + 2] * tone * (1 - 0.78 * stain) + value
        if (!(x % 4 || y % 4)) {
          const k = (((y / 4) * N) / 4 + x / 4) * 4
          const r = rough - gloss + clamp((h - 74) / 150) * 0.07 + noise * 0.049
          masks.data.set([255, Math.round(255 * clamp(r)), 0, 255], k)
        }
        if (!(x % 2 || y % 2)) {
          const k = (((y / 2) * N) / 2 + x / 2) * 4
          const scale = skin ? 0.0045 : tile === 13 ? 0.013 : 0.008
          const nx = (height[j - 2] - height[j + 2]) * scale + (tile === 13 ? 0.18 * sin(x * 0.91) : 0)
          const ny = (height[j + 2 * N] - height[j - 2 * N]) * scale
          const inv = 127 / Math.hypot(nx, ny, 1)
          normals.data.set([128 + nx * inv, 128 + ny * inv, 128 + inv, 255], k)
        }
      }
  }
  base.putImageData(data, 0, 0)
  normal.putImageData(normals, 0, 0)
  packed.putImageData(masks, 0, 0)
  return [canvas, normal.canvas, packed.canvas]
}

// Encode each map once. The default GLTFExporter applies the same JPEG
// quality to all images, including the much smoother roughness channel.
export function encodeFinish(maps) {
  return (writer) => ({
    async writeMaterialAsync(material, def) {
      const json = writer.json
      json.images ??= []
      json.textures ??= []
      const indices = []
      for (const [i, map] of maps.entries()) {
        const blob = await new Promise((resolve) => map.toBlob(resolve, 'image/jpeg', [0.82, 0.84, 0.72][i]))
        if (!blob) throw Error('Cannot encode character textures')
        const bufferView = await writer.processBufferViewImage(blob)
        const source = json.images.push({ mimeType: blob.type, bufferView }) - 1
        indices.push({ index: json.textures.push({ source }) - 1 })
      }
      const [color, normal, roughness] = indices
      def.pbrMetallicRoughness.baseColorTexture = color
      def.pbrMetallicRoughness.metallicRoughnessTexture = roughness
      def.normalTexture = normal
    },
  })
}

// Estimate short-range ambient occlusion in bind pose with oriented triangle
// disks. Bake into vertex colour, so no extra runtime texture is needed.
export function contactShade(geometry) {
  const { position, normal, color, surface } = geometry.attributes
  const ix = geometry.index.array
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone()
  const faces = []
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(position, ix[i])
    b.fromBufferAttribute(position, ix[i + 1])
    c.fromBufferAttribute(position, ix[i + 2])
    const center = a
      .clone()
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3)
    const axis = b.sub(a).cross(c.sub(a))
    const area = (axis.length() * 0.5) / Math.PI
    if (area > 1e-8) faces.push({ center, axis: axis.clone().normalize(), area })
  }
  for (let i = 0; i < position.count; i++) {
    const p = a.fromBufferAttribute(position, i)
    const n = b.fromBufferAttribute(normal, i)
    const radius = surface.getX(i) < 2 ? 0.052 : 0.108
    const range = radius * radius
    let blocked = 0
    for (const { center, axis, area } of faces) {
      if (Math.abs(center.y - p.y) > radius) continue
      const d = c.subVectors(center, p)
      const r = d.lengthSq()
      if (r >= range || r < 1e-6) continue
      const out = n.dot(d),
        incoming = -axis.dot(d)
      if (out <= 0 || incoming <= 0) continue
      blocked += ((((out * incoming) / r) * area) / (r + area)) * (1 - r / range) ** 2
    }
    const shade = 0.39 + 0.61 * Math.exp(-1.57 * blocked)
    color.setXYZ(i, color.getX(i) * shade, color.getY(i) * shade, color.getZ(i) * shade)
  }
}
