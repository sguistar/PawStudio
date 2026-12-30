import {autoFrame, type Framing} from './smartCrop'
import type {Candidate} from '../ai/inference'
import type {Language, Text} from '../locale'
import type {Receipt} from './pricing'

export const palettes = [
  {ink:'#103f36', shade:'#092d28', paper:'#fcf4df', accent:'#f6c45e', name:['松针绿','Pine']},
  {ink:'#a63328', shade:'#641f20', paper:'#fff1db', accent:'#ffd38b', name:['朱砂红','Vermilion']},
  {ink:'#214d73', shade:'#112b46', paper:'#edf5ef', accent:'#a5e5ee', name:['深海蓝','Harbour']},
  {ink:'#6e3e2d', shade:'#3b241f', paper:'#fff0df', accent:'#ffab85', name:['栗棕色','Chestnut']}
]
export type Palette = typeof palettes[number]
export type Design = 'cover' | 'quest' | 'holiday'
export const designs: Design[] = ['cover','quest','holiday']
export const titles = (t: Text) => ({
  cover:t('杂志封面','Magazine'), quest:t('冒险收藏卡','Hero card'), holiday:t('节庆贺卡','Holiday')
})
export const defaultColors = {cover:0, quest:2, holiday:1}
export const traits = [
  ['好奇宝宝','Curious soul'], ['小小冒险家','Little explorer'], ['拥抱专家','Cuddle expert'],
  ['零食侦探','Snack detective'], ['午睡冠军','Nap champion'], ['快乐源泉','Pure joy']
]
export type Draft = {
  design: Design
  colors: Record<Design, number>
  name: string
  trait: number
  note: string
  date: string
  frame: Framing
  receipt?: Receipt
}
export function newDraft(photo: Candidate): Draft {
  const today = new Date()
  return {design:'cover', colors:{...defaultColors}, name:photo.sampleName ?? '', trait:1,
    note:'', date: new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10),
    frame:autoFrame(photo.analysis.scene)}
}

export type Art = {
  image: HTMLImageElement
  light: number
  draft: Draft
  lang: Language
}
export const colorFor = (draft: Draft) => palettes[draft.colors[draft.design]]
export const names = (art: Art) => ({
  name: art.draft.name.trim() || (art.lang==='zh'?'小可爱':'Darling'),
  trait: traits[art.draft.trait][art.lang==='zh'?0:1]
})
