import {words} from '../../locale'
import type {Profile} from '../adoption'
import {colorFor, type Art} from '../design'
import {bold, box, condensed, disc, imageIn, mono, paw, rule, script, sheet, star, type} from '../drawing'

export const adoptionWindow = {x:40,y:40,w:920,h:762}

export function drawAdoption(canvas:HTMLCanvasElement, art:Art, width:number, pet:Profile) {
  const t=words(art.lang)
  const c=sheet(canvas,width)
  const {ink,paper,accent}=colorFor(art.draft)
  box(c,0,0,1000,1250,paper)
  c.save()
  c.beginPath()
  c.roundRect(40,40,920,762,49)
  c.clip()
  imageIn(c,art,adoptionWindow)
  c.restore()
  c.save()
  c.translate(77,111)
  c.rotate(-.065)
  box(c,-14,-31,249,69,accent,35)
  paw(c,28,3,41,ink,-.2)
  type(c,t('等你领养','ADOPT ME'),134,4,36,ink,condensed,144)
  c.restore()
  c.save()
  c.translate(844,784)
  c.rotate(.15)
  star(c,0,0,111,ink,24,.93)
  type(c,t('给我','Take me'),0,-21,44,paper,script,148)
  type(c,t('一个家','home!'),0,28,50,accent,script,139)
  c.restore()
  type(c,pet.name.trim() || t('想认识你','Hello, friend'),51,891,134,ink,bold,659,'left',800)
  type(c,[pet.age,pet.location].map(s=>s.trim()).filter(Boolean).join('   /   ') || t('寻找一个温暖的家','Looking for a loving home'),
    56,998,35,ink,bold,885,'left')
  rule(c,56,1040,942,1040,ink,1.5)
  type(c,pet.bio.trim() || t('想认识我吗？请向发布者询问领养详情。','Ask the rescue team about meeting me.'),
    56,1087,36,ink,bold,885,'left',500)
  box(c,0,1141,1000,109,ink)
  disc(c,82,1195,34,accent)
  paw(c,82,1194,42,ink,-.21)
  const contact = pet.example ? t('示例档案 · 非真实领养信息','SAMPLE PROFILE   /   FOR DEMONSTRATION ONLY') :
    pet.contact.trim() || t('了解领养详情，请联系发布者','Contact the poster for adoption details')
  type(c,contact,142,1196,36,paper,pet.example?mono:bold,805,'left')
}
