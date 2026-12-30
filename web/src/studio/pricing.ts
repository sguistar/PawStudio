import type {Text} from '../locale'

export const prices = {single:{USD:599, MYR:1990}, batch:{USD:899, MYR:2990}} as const
export type Currency = keyof typeof prices.single
export type Offer = keyof typeof prices
export type Project = 'meals' | 'vet' | 'foster'
export type Method = 'Stripe' | 'FPX'
export type Receipt = {
  id: string; created: string; offer: Offer; count: number; project: Project; currency: Currency; method: Method
}
export const beneficiaries = (t: Text): Record<Project, string> => ({
  meals: t('流浪动物口粮', 'Shelter meals'),
  vet: t('紧急医疗救助', 'Emergency vet care'),
  foster: t('临时寄养支持', 'Foster care')
})

export function money(value: number, currency: Currency) {
  return (currency === 'USD' ? 'US$' : 'RM ') + (value / 100).toFixed(2)
}

export function split(currency: Currency, offer: Offer) {
  const total = prices[offer][currency]
  const rescue = Math.round(total * 0.7)
  const platform = Math.round(total * 0.2)
  return {total, rescue, platform, reserve: total - rescue - platform}
}

// Deliberately tab-local. Never infer payment or disbursement from this value.
let recent: number[] = []
export function issueReceipt(project: Project, currency: Currency, method: Method, offer: Offer, count: number): Receipt | null {
  const now = Date.now()
  recent = recent.filter(time => now - time < 30000)
  if (recent.length >= 3) return null
  recent.push(now)
  return {
    id: 'DEMO-' + crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(),
    created: new Date(now).toISOString().slice(0, 10),
    project, currency, method, offer, count
  }
}
