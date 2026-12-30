import {createContext, useContext} from 'react'

export type Language = 'zh' | 'en'
export type Text = (zh: string, en: string) => string
export const LanguageContext = createContext<Language>('zh')
export const words = (lang: Language): Text => (zh, en) => lang === 'zh' ? zh : en
export function useText() {
  return words(useContext(LanguageContext))
}

export function initialLanguage(): Language {
  const param = new URLSearchParams(location.search).get('lang')
  if (param === 'en' || param === 'zh') return param
  return navigator.language.startsWith('zh') ? 'zh' : 'en'
}

export function photoName(id: number, t: Text) {
  return t('照片 ', 'Photo ') + String(id).padStart(2, '0')
}
