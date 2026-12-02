export const CURRENCIES = ['EUR', 'USD', 'CZK', 'GBP'] as const
export type Currency = (typeof CURRENCIES)[number]

export const TRAVELER_OPTIONS = ['1', '2', '3-4', '5+'] as const
export type TravelerOption = (typeof TRAVELER_OPTIONS)[number]

export const TRAVEL_STYLES = ['beach', 'adventure', 'luxury', 'culture', 'budget'] as const
export type TravelStyle = (typeof TRAVEL_STYLES)[number]

export const LANGUAGES = ['en', 'cs'] as const
export type PlanLanguage = (typeof LANGUAGES)[number]

/** Longest trip we generate a day-by-day itinerary for. */
export const MAX_TRIP_DAYS = 21

export interface TripPlanRequest {
  departureCity: string
  /** Empty when `surpriseMe` is true. */
  destination: string
  surpriseMe: boolean
  departureDate: string // YYYY-MM-DD
  returnDate: string // YYYY-MM-DD
  budget: number
  currency: Currency
  travelers: TravelerOption
  style: TravelStyle
  language: PlanLanguage
}

export interface TripPlan {
  destination: {
    name: string
    country: string
    tagline: string
    whyItFits: string
    highlights: string[]
    bestAreasToStay: string[]
    weatherNote: string
    gettingThere: string
  }
  alternatives: Array<{ name: string; country: string; reason: string }>
  budget: {
    currency: string
    totalMin: number
    totalMax: number
    perPersonMin: number
    perPersonMax: number
    breakdown: Array<{ category: string; min: number; max: number; note: string }>
    verdict: 'comfortable' | 'tight' | 'over'
    advice: string
  }
  itinerary: Array<{
    day: number
    date: string
    title: string
    morning: string
    afternoon: string
    evening: string
    tip: string
  }>
  practicalTips: string[]
  priceDisclaimer: string
}

/** Error codes the server sends; the client maps them to localized messages. */
export type PlanErrorCode =
  | 'INVALID_INPUT'
  | 'CONFIG'
  | 'AUTH'
  | 'RATE_LIMIT'
  | 'OVERLOADED'
  | 'CONNECTION'
  | 'TIMEOUT'
  | 'INVALID_OUTPUT'
  | 'REFUSAL'
  | 'UNKNOWN'

/** NDJSON events streamed from the server function. */
export type PlanStreamEvent =
  | { type: 'progress'; stage: 'destination' | 'budget' | 'itinerary' | 'tips'; day?: number }
  | { type: 'result'; plan: TripPlan }
  | { type: 'error'; code: PlanErrorCode; message: string; fields?: Record<string, string> }
