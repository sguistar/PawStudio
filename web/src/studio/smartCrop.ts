export type Point = {x: number; y: number}
export type Framing = Point & {zoom: number; enhance: boolean}
export type Region = {x: number; y: number; w: number; h: number}
export type Scene = {focus: Point; light: number; edgeDetail: number; heat: ImageData}
export const clamp = (x: number, low = 0, high = 1) => Math.max(low, Math.min(x, high))

// Use the same small RGB frame as inference. This is a visual-detail map,
// not a species detector or a neural attribution map.
export function inspectScene(pixels: ImageData): Scene {
  const {width, height, data} = pixels
  const side = 28
  const energy = new Float32Array(side * side)
  const gray = new Uint8Array(width * height)
  let light = 0
  for (let i = 0; i < gray.length; i++) {
    const j = i * 4
    gray[i] = (54 * data[j] + 183 * data[j + 1] + 19 * data[j + 2]) >> 8
    light += gray[i]
  }
  light /= gray.length * 255
  let edge = 0, count = 0
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const gx = Math.abs(gray[i + 1] - gray[i - 1])
      const gy = Math.abs(gray[i + width] - gray[i - width])
      const texture = Math.min(150, gx + gy)
      const col = Math.floor(x * side / width), row = Math.floor(y * side / height)
      energy[row * side + col] += texture + 0.12 * Math.abs(gray[i] - light * 255)
      if (col < 4 || row < 4 || col >= 24 || row >= 24) {
        if (texture > 50) edge++
        count++
      }
    }
  }

  const map = new Float32Array(energy.length)
  let best = 0, focus = {x: 0.5, y: 0.5}
  for (let i = 0; i < map.length; i++) {
    const x = i % side, y = Math.floor(i / side)
    for (let row = Math.max(0,y-4); row <= Math.min(side-1,y+4); row++) {
      for (let col = Math.max(0,x-4); col <= Math.min(side-1,x+4); col++) {
        const d2 = (col-x)**2 + (row-y)**2
        map[i] += energy[row * side + col] * Math.max(0, 20-d2)
      }
    }
    // A soft central prior reduces attraction to busy corners and borders.
    const u = (x+0.5)/side, v = (y+0.5)/side
    map[i] *= Math.exp(-4.2 * ((u-0.5)**2 + (v-0.43)**2))
    if (map[i] > best) {
      best = map[i]
      focus = {x: u, y: v}
    }
  }
  const heat = new ImageData(side, side)
  for (let i = 0; i < map.length; i++) {
    const value = map[i] / (best || 1)
    heat.data.set([255, 215 - value * 140, 25, 165 * value ** 1.6], 4*i)
  }
  return {focus, light, edgeDetail: edge / count, heat}
}

export function autoFrame(scene: Scene): Framing {
  return {...scene.focus, zoom: 1, enhance: true}
}

// The focal point is stored in normalized source coordinates so the same edit
// works for a cover, a square crop and a story export.
export function crop(width: number, height: number, aspect: number, framing: Framing): Region {
  const w = Math.min(width, height * aspect) / framing.zoom, h = w / aspect
  return { x: clamp(width * framing.x - w / 2, 0, width-w),
    y: clamp(height * framing.y - h / 2, 0, height-h), w, h }
}

export function photoFilter(light: number) {
  const brightness = clamp(1 + (0.52-light)*0.42, 0.94, 1.16)
  return 'brightness(' + brightness + ') contrast(1.045) saturate(1.055)'
}
