import {box, condensed, disc, imageIn, ivory, mono, paw, rule, star, type, type Pen} from '../drawing'
import {colorFor, names, type Art} from '../design'

export const questWindow = {x:54,y:172,w:892,h:681}
function frame(x:number,y:number,w:number,h:number,d:number) {
  return new Path2D('M'+(x+d)+' '+y+' h'+(w-2*d)+' l'+d+' '+d+' v'+(h-2*d)+' l-'+d+' '+d+' h-'+(w-2*d)+' l-'+d+' -'+d+' v-'+(h-2*d)+'Z')
}

const stats = [[95,80,72],[88,99,74],[79,65,99],[99,84,72],[68,62,99],[80,95,97]]
export function quest(c: Pen, art: Art) {
  const {ink,shade,accent} = colorFor(art.draft)
  const {name,trait} = names(art)
  const gold='#ffcf64'
  box(c,0,0,1000,1250,shade)
  for(let x=-1200;x<1120;x+=24) rule(c,x,0,x+1200,1250,ink,1)
  c.strokeStyle=accent
  c.lineWidth=3
  c.stroke(frame(22,22,956,1206,44))
  c.fillStyle=ink
  c.fill(frame(42,42,916,1166,34))
  c.save()
  c.clip(frame(54,172,892,681,38))
  imageIn(c,art,questWindow)
  c.restore()
  c.strokeStyle=accent
  c.lineWidth=5
  c.stroke(frame(54,172,892,681,38))
  disc(c,116,108,48,shade)
  paw(c,116,106,62,accent,-.14)
  type(c,name.toUpperCase(),183,106,96,ivory,condensed,525,'left')
  type(c,'LV.  01',911,86,40,accent,mono,180,'right')
  for(let i=0;i<5;i++) star(c,737+40*i,133,17,gold,5,.51)
  for (const [x,y] of [[60,220],[936,795],[930,227],[66,794]]) {
    star(c,x,y,22,accent)
  }
  c.fillStyle=shade
  c.fill(frame(162,797,676,108,43))
  c.strokeStyle=gold
  c.lineWidth=4
  c.stroke(frame(162,797,676,108,43))
  star(c,239,851,22,gold)
  star(c,761,851,22,gold)
  type(c,trait.toUpperCase(),500,850,52,ivory,condensed,440)
  const zh=art.lang==='zh'
  const labels=zh ? ['好奇心','冒险力','亲和力'] : ['WITS','COURAGE','CHARM']
  const values=stats[art.draft.trait]
  for(let i=0;i<3;i++) {
    const x=94+i*285
    if(i)rule(c,x-31,961,x-31,1087,accent,1)
    const y=965
    if (i===0) star(c,x+30,y+42,36,accent,8,.55)
    if (i===1) {
      c.save()
      c.translate(x+8,y+8)
      c.fillStyle=gold
      c.fill(new Path2D('M30 0 H58 L34 26 H52 L9 75 L21 39 H0Z'))
      c.restore()
    }
    if (i===2) {
      c.save()
      c.translate(x+4,y+14)
      c.fillStyle='#ff9971'
      c.fill(new Path2D('M0 10 H12 V0 H26 V10 H38 V0 H52 V10 H64 V36 H53 V47 H43 V57 H32 V66 H22 V56 H12 V44 H0Z'))
      c.restore()
    }
    type(c,String(values[i]),x+143,y+13,79,ivory,condensed)
    type(c,labels[i],x+143,y+69,26,accent,condensed,148)
    for(let j=0;j<10;j++) box(c,x+23*j,y+111,18,12,j<Math.round(values[i]/10)?gold:shade)
  }
  rule(c,75,1128,925,1128,accent)
  type(c,'PAW QUEST    /    COMPANION SERIES',81,1165,22,ivory,mono,595,'left')
  type(c,'SR   '+('00'+(art.draft.trait+1)).slice(-3)+' / 006',918,1165,23,gold,mono,284,'right')
}
