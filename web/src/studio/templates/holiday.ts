import {box, disc, imageIn, ivory, mono, paw, rule, script, star, type, type Pen} from '../drawing'
import {colorFor, names, type Art} from '../design'

export const holidayWindow = {x:150,y:245,w:700,h:700}
function twig(c: Pen, x: number, y: number, angle: number, color: string) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  rule(c,0,0,0,-118,color,3)
  c.fillStyle=color
  for (let i=0;i<4;i++) {
    for(const side of [-1,1]) {
      c.save()
      c.translate(0,-8-i*27)
      c.scale(side,1)
      c.fill(new Path2D('M0 0 Q-4 -22 35 -31 Q30 -9 0 0Z'))
      c.restore()
    }
  }
  for(const [u,v] of [[0,-129],[12,-139],[-12,-139]])disc(c,u,v,8,'#ffb45d')
  c.restore()
}
function snow(c: Pen,x: number,y: number,r: number,color: string) {
  c.save()
  c.translate(x,y)
  for(let i=0;i<6;i++) {
    c.rotate(Math.PI/3)
    rule(c,0,0,0,-r,color,3)
    rule(c,-r*.24,-r*.86,0,-r*.55,color,3)
    rule(c,r*.24,-r*.86,0,-r*.55,color,3)
  }
  c.restore()
}
export function holiday(c: Pen, art: Art) {
  const {ink,paper,accent} = colorFor(art.draft)
  const {name,trait} = names(art)
  box(c,0,0,1000,1250,paper)
  box(c,23,23,954,1204,ink,38)
  for(let i=0;i<144;i++) {
    const x=58+(i*293%886), y=47+(i*179%1136)
    if(y>215 && y<985) disc(c,x,y,2+i%4,paper)
  }
  for(let i=0;i<2;i++) {
    c.save()
    if(i) { c.translate(1000,0); c.scale(-1,1) }
    twig(c,82,207,.25,paper)
    star(c,172,72,24,accent)
    twig(c,118,1190,-.32,paper)
    twig(c,102,1183,1.24,paper)
    snow(c,127,366,44,accent)
    snow(c,125,828,36,accent)
    star(c,99,950,35,paper)
    star(c,199,223,29,accent)
    c.restore()
  }
  type(c,'Happy Holidays',500,132,118,paper,script,612)
  for(let i=0;i<48;i++) {
    const a=i*Math.PI/24
    disc(c,500+350*Math.cos(a),595+350*Math.sin(a),29,paper)
  }
  disc(c,500,595,352,paper)
  c.save()
  c.beginPath()
  c.arc(500,595,337,0,Math.PI*2)
  c.clip()
  imageIn(c,art,holidayWindow)
  c.restore()
  disc(c,500,948,53,paper)
  disc(c,500,948,43,ink)
  paw(c,500,947,51,ivory,.12)
  type(c,'WITH LOVE FROM',500,1017,23,accent,mono)
  type(c,name,500,1090,90,paper,script,595)
  type(c,trait.toUpperCase(),500,1170,26,paper,mono,463)
}
