import {type Art, type Design} from '../design'
import {sheet, stamp} from '../drawing'
import {cover, coverWindow} from './cover'
import {quest, questWindow} from './quest'
import {holiday, holidayWindow} from './holiday'

const designs = {cover, quest, holiday}
export const frames = {cover:coverWindow, quest:questWindow, holiday:holidayWindow}
export function renderDesign(canvas: HTMLCanvasElement, art: Art, width: number, preview: boolean) {
  const c = sheet(canvas, width)
  designs[art.draft.design](c, art)
  if (preview) stamp(c)
}
export const withDesign = (art: Art, design: Design): Art => ({
  ...art, draft:{...art.draft, design}
})
