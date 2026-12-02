import { Gem, Landmark, Mountain, Palmtree, PiggyBank } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  CURRENCIES,
  TRAVEL_STYLES,
  tripNights,
  useTravel,
  type Currency,
  type TravelStyle,
} from '../../travel/TravelContext'

const STYLE_ICONS: Record<TravelStyle, LucideIcon> = {
  luxury: Gem,
  adventure: Mountain,
  beach: Palmtree,
  culture: Landmark,
  budget: PiggyBank,
}

export function TripProfileForm() {
  const { t, trip, updateTrip } = useTravel()
  const nights = tripNights(trip)

  return (
    <div className="p-6 card sm:p-8 shadow-lift">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-forest">{t.tripTitle}</h2>
          <p className="mt-1 text-sm text-muted">{t.tripSubtitle}</p>
        </div>
        <span className="text-[11px] tracking-wider uppercase text-moss">{t.savedLocally}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="field-label" htmlFor="trip-departure">{t.departure}</label>
          <input
            id="trip-departure"
            className="field"
            value={trip.departure}
            placeholder={t.departurePh}
            onChange={(e) => updateTrip({ departure: e.target.value })}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="trip-destination">{t.destination}</label>
          <input
            id="trip-destination"
            className="field"
            value={trip.destination}
            placeholder={t.destinationPh}
            onChange={(e) => updateTrip({ destination: e.target.value })}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="trip-start">
            {t.startDate}
          </label>
          <input
            id="trip-start"
            type="date"
            className="field"
            value={trip.startDate}
            onChange={(e) => updateTrip({ startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="trip-end">
            {t.endDate}
            {nights !== null && (
              <span className="ml-2 normal-case tracking-normal font-medium text-gold">
                · {t.nights(nights)}
              </span>
            )}
          </label>
          <input
            id="trip-end"
            type="date"
            className="field"
            min={trip.startDate || undefined}
            value={trip.endDate}
            onChange={(e) => updateTrip({ endDate: e.target.value })}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="trip-budget">{t.budget}</label>
          <div className="flex gap-2">
            <input
              id="trip-budget"
              type="number"
              min={0}
              inputMode="numeric"
              className="field"
              value={trip.budget}
              placeholder={t.budgetPh}
              onChange={(e) => updateTrip({ budget: e.target.value })}
            />
            <select
              aria-label={t.currency}
              className="field !w-24"
              value={trip.currency}
              onChange={(e) => updateTrip({ currency: e.target.value as Currency })}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="trip-travelers">{t.travelers}</label>
          <div className="flex items-center overflow-hidden bg-white border rounded-xl border-sand">
            <button
              type="button"
              className="px-4 py-2.5 text-forest hover:bg-cream disabled:opacity-40"
              disabled={trip.travelers <= 1}
              onClick={() => updateTrip({ travelers: Math.max(1, trip.travelers - 1) })}
              aria-label="−"
            >
              −
            </button>
            <input
              id="trip-travelers"
              type="number"
              min={1}
              max={50}
              className="flex-1 w-full py-2.5 text-sm text-center bg-transparent outline-none text-ink [appearance:textfield]"
              value={trip.travelers}
              onChange={(e) =>
                updateTrip({ travelers: Math.min(50, Math.max(1, Number(e.target.value) || 1)) })
              }
            />
            <button
              type="button"
              className="px-4 py-2.5 text-forest hover:bg-cream"
              onClick={() => updateTrip({ travelers: Math.min(50, trip.travelers + 1) })}
              aria-label="+"
            >
              +
            </button>
          </div>
        </div>

        <div className="sm:col-span-2">
          <span className="field-label">{t.style}</span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={t.style}>
            {TRAVEL_STYLES.map((s) => {
              const Icon = STYLE_ICONS[s]
              const active = trip.style === s
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updateTrip({ style: s })}
                  className={`flex flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] sm:text-xs font-medium rounded-xl border transition ${
                    active
                      ? 'bg-forest text-cream border-forest shadow-soft'
                      : 'bg-white text-forest border-sand hover:border-forest-soft'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-gold' : 'text-moss'}`} />
                  <span className="truncate max-w-full">{t.styles[s]}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
