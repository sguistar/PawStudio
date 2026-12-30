import {names, type Art} from '../design'
import {box, disc, rule, type, imageIn, star, paw, bold, display, mono, type Pen} from '../drawing'
import {beneficiaries, money, split, type Receipt} from '../pricing'
import {words} from '../../locale'

export function certificate(c: Pen, art: Art, order: Receipt) {
  const t = words(art.lang)
  const {name} = names(art)
  const ink='#113f34', paper='#fff8e6', gold='#f7c665'
  box(c,0,0,1000,1250,ink)
  box(c,26,26,948,1198,paper,38)
  c.strokeStyle=ink
  c.lineWidth=2
  c.beginPath()
  c.roundRect(43,43,914,1164,25)
  c.stroke()
  type(c,'PAWSTUDIO    /    SIMULATED CHECKOUT',500,100,27,ink,mono)
  rule(c,91,149,908,149,ink)
  type(c,t('模拟公益纪念证书','A paw of kindness'),500,240,81,ink,display,860)
  disc(c,500,532,217,ink)
  c.save()
  c.beginPath()
  c.arc(500,532,207,0,Math.PI*2)
  c.clip()
  imageIn(c,art,{x:293,y:325,w:414,h:414})
  c.restore()
  for(const s of [-1,1]) {
    star(c,500+s*312,500,49,ink)
    star(c,500+s*350,588,23,ink)
    star(c,500+s*267,414,22,ink)
  }
  star(c,648,683,81,gold,22,.9)
  paw(c,648,683,85,ink,.15)
  type(c,name,500,824,78,ink,display,770)
  const amount=money(split(order.currency,order.offer).rescue,order.currency)
  type(c,beneficiaries(t)[order.project]+'   /   '+amount,500,921,41,ink,bold,813)
  type(c,t('仅为模拟展示，未发生扣款或捐款','Simulation only. No charge or donation was made.'),500,1001,31,ink,bold,810)
  rule(c,91,1054,908,1054,ink)
  type(c,order.id+'    ·    '+order.created,500,1108,28,ink,mono,822)
  type(c,(order.offer==='batch'?order.count+t(' 张合计 · ',' PHOTOS TOTAL  /  '):'')+t('无收据或抵税效力','NOT A RECEIPT'),500,1161,23,ink,mono)
}
