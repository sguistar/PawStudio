import {names, type Art, colorFor} from '../design'
import {box, rule, type, paragraph, paw, imageIn, script, bold, display, mono, type Pen} from '../drawing'
import {words} from '../../locale'

export function memory(c: Pen, art: Art) {
  const t = words(art.lang)
  const {name, trait} = names(art)
  const {ink, paper} = colorFor(art.draft)
  box(c,0,0,1000,1250,paper)
  type(c,'PAWSTUDIO   /   MEMORY BOOK',68,75,25,ink,mono,552,'left')
  type(c,art.draft.date,933,75,25,ink,mono,285,'right')
  rule(c,67,110,933,110,ink)
  type(c,t('成长手记','A day to remember'),500,194,79,ink,display,836)
  box(c,68,278,864,558,'#fff')
  imageIn(c,art,{x:86,y:296,w:828,h:522})
  box(c,136,261,132,31,ink+'99')
  box(c,731,818,132,31,ink+'99')
  type(c,name,69,922,88,ink,script,516,'left')
  type(c,trait,930,919,29,ink,bold,307,'right')
  rule(c,67,991,933,991,ink)
  paragraph(c,art.draft.note.trim() || t('今天的你，又让我多笑了一次。','You gave me one more reason to smile today.'),1045,845,30,ink)
  paw(c,500,1189,48,ink)
}
