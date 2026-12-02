import {
  CURRENCIES,
  LANGUAGES,
  MAX_TRIP_DAYS,
  TRAVELER_OPTIONS,
  TRAVEL_STYLES,
  type TripPlan,
  type TripPlanRequest,
} from './types'

/** Field → error key. Keys are translated in the UI (see planner/i18n.ts). */
export type FieldErrors = Partial<Record<keyof TripPlanRequest, ValidationKey>>

export type ValidationKey =
  | 'required'
  | 'tooLong'
  | 'invalidDate'
  | 'dateInPast'
  | 'returnBeforeDeparture'
  | 'tripTooLong'
  | 'invalidBudget'
  | 'invalidOption'

const isoDate = /^\d{4}-\d{2}-\d{2}$/

function parseDate(value: string): number | null {
  if (!isoDate.test(value)) return null
  const t = Date.parse(`${value}T00:00:00Z`)
  return Number.isNaN(t) ? null : t
}

/** Today's date in UTC as YYYY-MM-DD (callers may pass the user's local "today"). */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function tripDays(departureDate: string, returnDate: string): number | null {
  const a = parseDate(departureDate)
  const b = parseDate(returnDate)
  if (a === null || b === null || b < a) return null
  return Math.round((b - a) / 86_400_000) + 1
}

/**
 * Validates a trip request. Used by the form (instant feedback) and the server (never trust the client).
 * `today` lets the browser use the traveller's local date; the server allows one day of slack for time zones.
 */
export function validateTripRequest(input: Partial<TripPlanRequest>, today = todayISO()): FieldErrors {
  const errors: FieldErrors = {}
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

  const departureCity = text(input.departureCity)
  if (!departureCity) errors.departureCity = 'required'
  else if (departureCity.length > 80) errors.departureCity = 'tooLong'

  if (!input.surpriseMe) {
    const destination = text(input.destination)
    if (!destination) errors.destination = 'required'
    else if (destination.length > 80) errors.destination = 'tooLong'
  }

  const dep = text(input.departureDate)
  const ret = text(input.returnDate)
  const depT = parseDate(dep)
  const retT = parseDate(ret)
  const todayT = parseDate(today)!

  if (!dep) errors.departureDate = 'required'
  else if (depT === null) errors.departureDate = 'invalidDate'
  else if (depT < todayT) errors.departureDate = 'dateInPast'

  if (!ret) errors.returnDate = 'required'
  else if (retT === null) errors.returnDate = 'invalidDate'
  else if (depT !== null && retT < depT) errors.returnDate = 'returnBeforeDeparture'
  else if (depT !== null && (tripDays(dep, ret) ?? 0) > MAX_TRIP_DAYS) errors.returnDate = 'tripTooLong'

  const budget = Number(input.budget)
  if (input.budget === undefined || input.budget === null || (input.budget as unknown) === '')
    errors.budget = 'required'
  else if (!Number.isFinite(budget) || budget <= 0 || budget > 10_000_000) errors.budget = 'invalidBudget'

  if (!CURRENCIES.includes(input.currency as never)) errors.currency = input.currency ? 'invalidOption' : 'required'
  if (!TRAVELER_OPTIONS.includes(input.travelers as never))
    errors.travelers = input.travelers ? 'invalidOption' : 'required'
  if (!TRAVEL_STYLES.includes(input.style as never)) errors.style = input.style ? 'invalidOption' : 'required'
  if (!LANGUAGES.includes(input.language as never)) errors.language = input.language ? 'invalidOption' : 'required'

  return errors
}

/* ---------- AI output validation ---------- */

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const isStrArr = (v: unknown, min = 1) => Array.isArray(v) && v.length >= min && v.every(isStr)

/**
 * Checks the model's tool input against the TripPlan shape.
 * Returns a list of problems (empty = valid) so they can be logged server-side.
 */
export function checkTripPlan(value: unknown, expectedDays: number): string[] {
  const problems: string[] = []
  const p = value as TripPlan
  if (!p || typeof p !== 'object') return ['not an object']

  const d = p.destination
  if (!d || !isStr(d.name) || !isStr(d.country) || !isStr(d.whyItFits) || !isStr(d.tagline))
    problems.push('destination fields')
  if (d && (!isStrArr(d.highlights) || !isStrArr(d.bestAreasToStay))) problems.push('destination lists')

  if (!Array.isArray(p.alternatives)) problems.push('alternatives')

  const b = p.budget
  if (!b || !isNum(b.totalMin) || !isNum(b.totalMax) || !isNum(b.perPersonMin) || !isNum(b.perPersonMax))
    problems.push('budget totals')
  else if (b.totalMin > b.totalMax) problems.push('budget min > max')
  if (!b || !Array.isArray(b.breakdown) || b.breakdown.length === 0) problems.push('budget breakdown')
  else if (!b.breakdown.every((x) => isStr(x.category) && isNum(x.min) && isNum(x.max)))
    problems.push('budget breakdown items')
  if (!b || !['comfortable', 'tight', 'over'].includes(b.verdict)) problems.push('budget verdict')

  // A day-count mismatch is tolerated (logged by the caller); an empty or malformed itinerary is not.
  if (!Array.isArray(p.itinerary) || p.itinerary.length === 0 || p.itinerary.length > expectedDays + 1)
    problems.push('itinerary length')
  else if (!p.itinerary.every((x) => isStr(x.title) && isStr(x.morning) && isStr(x.afternoon) && isStr(x.evening)))
    problems.push('itinerary items')

  if (!Array.isArray(p.practicalTips)) problems.push('practicalTips')
  if (!isStr(p.priceDisclaimer)) problems.push('priceDisclaimer')
  return problems
}
