import {crop, photoFilter, type Region} from './smartCrop'
import type {Art} from './design'

export type Pen = CanvasRenderingContext2D
export const display = '"Bodoni Moda", Georgia, "Songti SC", SimSun, serif'
export const bold = '"Bricolage Grotesque Variable", "Microsoft YaHei", sans-serif'
export const condensed = '"Barlow Condensed", Impact, "Microsoft YaHei", sans-serif'
export const script = 'Caveat, "KaiTi", cursive'
export const mono = '"Courier New", monospace'
export const ivory = '#fff9ea'

// All designs use a 1000-unit-wide artboard. Preview and export use identical geometry.
export function sheet(canvas: HTMLCanvasElement, width: number, height = 1250) {
  canvas.width = width
  canvas.height = Math.round(width * height / 1000)
  const c = canvas.getContext('2d')!
  c.scale(width/1000, width/1000)
  c.imageSmoothingQuality = 'high'
  return c
}

export function box(c: Pen, x: number, y: number, w: number, h: number, color: string, radius = 0) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x,y,w,h,radius)
  c.fill()
}

export function rule(c: Pen, x: number, y: number, x2: number, y2: number, color: string, size=2) {
  c.strokeStyle = color
  c.lineWidth = size
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(x2,y2)
  c.stroke()
}

export function type(c: Pen, value: string, x: number, y: number, size: number,
  color: string, family=bold, width=920, align: CanvasTextAlign='center', weight=700) {
  c.font = weight + ' ' + size + 'px ' + family
  c.textBaseline = 'alphabetic'
  c.textAlign = align
  c.fillStyle = color
  const measured = c.measureText(value)
  const h = measured.actualBoundingBoxAscent + measured.actualBoundingBoxDescent
  const ratio = Math.min(1, width / (measured.width || 1), size / (h || 1))
  if (ratio < 1) c.font = weight + ' ' + (size * ratio) + 'px ' + family
  const bounds = c.measureText(value)
  c.fillText(value, x, y + (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent)/2, width)
}

export function disc(c: Pen, x: number, y: number, radius: number, color: string) {
  c.beginPath()
  c.arc(x,y,radius,0,Math.PI*2)
  c.fillStyle = color
  c.fill()
}

export function paw(c: Pen,x: number,y: number,size: number,color: string,angle=0) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(size/100,size/100)
  c.fillStyle = color
  for (const [dx,dy] of [[-36,-6],[-14,-27],[14,-27],[36,-6]]) {
    c.beginPath()
    c.ellipse(dx,dy,11,16,dx/90,0,Math.PI*2)
    c.fill()
  }
  c.fill(new Path2D('M0 -4 C-18 -4 -40 28 -28 39 C-18 48 -8 38 0 38 C8 38 18 48 28 39 C40 28 18 -4 0 -4'))
  c.restore()
}

export function star(c: Pen, x: number, y: number, size: number, color: string, tips=4, inner=.29) {
  c.fillStyle = color
  c.beginPath()
  for(let i=0;i<tips*2;i++){
    const angle = Math.PI * i / tips
    const r = i%2 ? inner*size : size
    c.lineTo(x+Math.sin(angle)*r,y-Math.cos(angle)*r)
  }
  c.closePath()
  c.fill()
}

export function imageIn(c: Pen, art: Art, region: Region) {
  const {x,y,w,h} = region
  const {image,draft} = art
  const src = crop(image.naturalWidth, image.naturalHeight, w/h, draft.frame)
  c.save()
  if (draft.frame.enhance) c.filter = photoFilter(art.light)
  c.drawImage(image,src.x,src.y,src.w,src.h,x,y,w,h)
  c.restore()
}

export function stamp(c: Pen) {
  c.save()
  c.translate(500,742)
  c.rotate(-.15)
  c.globalAlpha = .5
  box(c,-237,-42,474,84,'#192d29',42)
  paw(c,-188,0,44,ivory)
  type(c, 'PawStudio  /  PREVIEW',25,1,34,ivory,bold,345)
  c.restore()
}

export function paragraph(c: Pen, text: string, at: number, width: number, size: number, color: string) {
  c.font = '500 '+size+'px '+bold
  const lines: string[] = []
  let line = ''
  for (const word of text.match(/[A-Za-z0-9'-]+|./gu) ?? []) {
    if (c.measureText(line + word).width > width && line.length) {
      lines.push(line.trim())
      line = ''
    }
    line += word
  }
  if (line) lines.push(line.trim())
  lines.forEach((value,i) => type(c,value,500,at+i*size*1.35,size,color,bold,width,'center',500))
}

let loading: Promise<unknown> | undefined
export function loadTypefaces() {
  return loading ??= Promise.all([display, bold, condensed, script].map(f=>document.fonts.load('700 48px ' + f)))
}
