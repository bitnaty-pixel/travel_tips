import type { Currency, TravelStyle } from './TravelContext'

export type PriceLevel = 'low' | 'moderate' | 'high'

/** Typical daily cost per person in EUR at a "moderate" price-level destination. */
const DAILY_EUR: Record<
  TravelStyle,
  { accommodation: number; food: number; localTransport: number; activities: number }
> = {
  budget: { accommodation: 28, food: 22, localTransport: 7, activities: 10 },
  adventure: { accommodation: 45, food: 32, localTransport: 18, activities: 45 },
  beach: { accommodation: 70, food: 40, localTransport: 10, activities: 20 },
  culture: { accommodation: 65, food: 42, localTransport: 12, activities: 30 },
  luxury: { accommodation: 230, food: 120, localTransport: 50, activities: 95 },
}

const PRICE_MULTIPLIER: Record<PriceLevel, number> = { low: 0.55, moderate: 1, high: 1.6 }

/** Approximate EUR → currency rates; only used for rough estimates. */
export const EUR_RATE: Record<Currency, number> = { EUR: 1, CZK: 25, USD: 1.08, GBP: 0.85 }

/** Default return-travel estimate per person in EUR, by style. */
export const DEFAULT_FLIGHT_EUR: Record<TravelStyle, number> = {
  budget: 150,
  adventure: 350,
  beach: 350,
  culture: 300,
  luxury: 900,
}

export interface BudgetInput {
  style: TravelStyle
  priceLevel: PriceLevel
  days: number
  travelers: number
  /** Return travel per person, already in the target currency. */
  flightsPerPerson: number
  currency: Currency
}

export interface BudgetLine {
  key: 'accommodation' | 'food' | 'localTransport' | 'activities' | 'flights' | 'buffer'
  amount: number
}

export function estimateBudget(input: BudgetInput) {
  const rate = EUR_RATE[input.currency]
  const mult = PRICE_MULTIPLIER[input.priceLevel]
  const base = DAILY_EUR[input.style]
  const days = Math.max(1, input.days)
  const people = Math.max(1, input.travelers)
  // Rooms are shared when travelling with others.
  const roomShare = people >= 2 ? 0.7 : 1

  const daily = (eur: number) => eur * mult * rate * days * people

  const lines: BudgetLine[] = [
    { key: 'accommodation', amount: daily(base.accommodation * roomShare) },
    { key: 'food', amount: daily(base.food) },
    { key: 'localTransport', amount: daily(base.localTransport) },
    { key: 'activities', amount: daily(base.activities) },
    { key: 'flights', amount: Math.max(0, input.flightsPerPerson) * people },
  ]
  const subtotal = lines.reduce((s, l) => s + l.amount, 0)
  lines.push({ key: 'buffer', amount: subtotal * 0.1 })
  const total = subtotal * 1.1

  return {
    lines,
    total,
    perPerson: total / people,
    perDay: total / days,
  }
}

export function formatMoney(amount: number, currency: Currency, lang: 'en' | 'cs') {
  return new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(amount))
}
