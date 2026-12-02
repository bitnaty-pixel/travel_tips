import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { dictionaries, type Dict, type Lang } from './i18n'

export type TravelStyle = 'luxury' | 'adventure' | 'beach' | 'culture' | 'budget'
export const TRAVEL_STYLES: TravelStyle[] = ['luxury', 'adventure', 'beach', 'culture', 'budget']

export type Currency = 'EUR' | 'CZK' | 'USD' | 'GBP'
export const CURRENCIES: Currency[] = ['EUR', 'CZK', 'USD', 'GBP']

export interface TripProfile {
  departure: string
  destination: string
  startDate: string
  endDate: string
  budget: string
  currency: Currency
  travelers: number
  style: TravelStyle
}

export const DEFAULT_TRIP: TripProfile = {
  departure: '',
  destination: '',
  startDate: '',
  endDate: '',
  budget: '',
  currency: 'EUR',
  travelers: 2,
  style: 'culture',
}

const TRIP_KEY = 'travel-tips:trip'
const LANG_KEY = 'travel-tips:lang'

interface TravelContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Dict
  trip: TripProfile
  updateTrip: (patch: Partial<TripProfile>) => void
}

const TravelContext = createContext<TravelContextValue | null>(null)

export function TravelProvider({ children }: { children: ReactNode }) {
  // Start with defaults so server and first client render match; hydrate from localStorage afterwards.
  const [lang, setLangState] = useState<Lang>('en')
  const [trip, setTrip] = useState<TripProfile>(DEFAULT_TRIP)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY)
      if (savedLang === 'en' || savedLang === 'cs') {
        setLangState(savedLang)
      } else if (navigator.language?.toLowerCase().startsWith('cs')) {
        setLangState('cs')
      }
      const savedTrip = localStorage.getItem(TRIP_KEY)
      if (savedTrip) {
        setTrip({ ...DEFAULT_TRIP, ...JSON.parse(savedTrip) })
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(TRIP_KEY, JSON.stringify(trip))
  }, [trip, hydrated])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<TravelContextValue>(
    () => ({
      lang,
      setLang: (l) => {
        setLangState(l)
        localStorage.setItem(LANG_KEY, l)
      },
      t: dictionaries[lang],
      trip,
      updateTrip: (patch) => setTrip((prev) => ({ ...prev, ...patch })),
    }),
    [lang, trip],
  )

  return <TravelContext.Provider value={value}>{children}</TravelContext.Provider>
}

export function useTravel() {
  const ctx = useContext(TravelContext)
  if (!ctx) throw new Error('useTravel must be used inside <TravelProvider>')
  return ctx
}

/** Number of nights between the two dates, or null if they are missing/invalid. */
export function tripNights(trip: TripProfile): number | null {
  if (!trip.startDate || !trip.endDate) return null
  const start = new Date(trip.startDate).getTime()
  const end = new Date(trip.endDate).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null
  return Math.round((end - start) / 86_400_000)
}
