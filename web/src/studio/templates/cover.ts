import {box, display, bold, condensed, imageIn, ivory, mono, paw, rule, script, star, type, type Pen} from '../drawing'
import {colorFor, names, type Art} from '../design'

export const coverWindow = {x:0, y:193, w:1000, h:838}

export function cover(c: Pen, art: Art) {
  const {ink,accent,paper} = colorFor(art.draft)
  const {name,trait} = names(art)
  box(c,0,0,1000,1250,paper)
  box(c,0,0,1000,198,ink)
  type(c,'THE COMPANION ISSUE',30,26,20,paper,mono,390,'left')
  type(c,art.draft.date.slice(0,7).replace('-',' / ') + '     VOL. 01',968,26,20,paper,mono,350,'right')
  paw(c,500,23,30,accent)
  rule(c,30,44,970,44,paper,1.5)
  type(c,'VOGUE PAW',500,119,169,paper,display,929)
  imageIn(c,art,coverWindow)
  // Small die-cut badge in the margin leaves the center of the portrait free.
  c.save()
  c.translate(873,314)
  c.rotate(.18)
  star(c,0,0,91,accent,22,.91)
  c.lineWidth=2
  c.strokeStyle=ink
  c.beginPath()
  c.arc(0,0,73,0,Math.PI*2)
  c.stroke()
  type(c,'THE',0,-38,19,ink,condensed)
  type(c,'GOOD',0,-5,39,ink,condensed)
  type(c,'ISSUE',0,28,25,ink,condensed)
  c.restore()
  box(c,0,1010,1000,240,paper)
  box(c,31,978,237,57,ink)
  type(c,'COVER STORY',150,1007,26,ivory,mono)
  type(c,name,32,1113,134,ink,display,674,'left')
  rule(c,731,1049,731,1178,ink,2)
  star(c,847,1061,19,ink)
  type(c,'One of',850,1105,45,ink,script)
  type(c,'a kind.',850,1148,52,ink,script)
  rule(c,33,1194,967,1194,ink,2)
  type(c,trait.toUpperCase(),33,1223,26,ink,bold,592,'left')
  type(c,'PAWSTUDIO',809,1224,20,ink,mono,154,'right')
  let x=831
  for(let i=0;i<24;i++){
    const w=1+(i*11%5)
    box(c,x,1210,w,25,ink)
    x+=w+2+(i%2)
  }
}
