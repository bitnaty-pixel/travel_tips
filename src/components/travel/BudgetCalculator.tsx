import { useEffect, useMemo, useState } from 'react'
import { Info } from 'lucide-react'
import { tripNights, useTravel } from '../../travel/TravelContext'
import {
  DEFAULT_FLIGHT_EUR,
  EUR_RATE,
  estimateBudget,
  formatMoney,
  type PriceLevel,
} from '../../travel/budget'
import { ToolShell } from './ToolShell'

const BAR_COLORS: Record<string, string> = {
  accommodation: 'bg-forest',
  food: 'bg-forest-soft',
  localTransport: 'bg-moss',
  activities: 'bg-gold',
  flights: 'bg-sand-deep',
  buffer: 'bg-sand',
}

export function BudgetCalculator() {
  const { t, lang, trip } = useTravel()
  const nights = tripNights(trip)

  const [priceLevel, setPriceLevel] = useState<PriceLevel>('moderate')
  const [days, setDays] = useState<number>(nights ?? 7)
  const [flights, setFlights] = useState<number | null>(null) // null = use default for style/currency

  // Keep days in sync with the trip dates when they change.
  useEffect(() => {
    if (nights) setDays(nights)
  }, [nights])

  const defaultFlights = Math.round(DEFAULT_FLIGHT_EUR[trip.style] * EUR_RATE[trip.currency])
  const flightsValue = flights ?? defaultFlights

  const result = useMemo(
    () =>
      estimateBudget({
        style: trip.style,
        priceLevel,
        days,
        travelers: trip.travelers,
        flightsPerPerson: flightsValue,
        currency: trip.currency,
      }),
    [trip.style, trip.travelers, trip.currency, priceLevel, days, flightsValue],
  )

  const money = (n: number) => formatMoney(n, trip.currency, lang)
  const budget = Number(trip.budget)
  const hasBudget = Number.isFinite(budget) && budget > 0
  const diff = hasBudget ? budget - result.total : 0
  const usage = hasBudget ? Math.min(100, (result.total / budget) * 100) : 0

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* Inputs */}
        <div className="p-6 space-y-5 card h-fit">
          <div>
            <span className="field-label">{t.priceLevel}</span>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'moderate', 'high'] as PriceLevel[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={priceLevel === p}
                  onClick={() => setPriceLevel(p)}
                  className={`px-2 py-2 text-xs font-medium rounded-xl border transition ${
                    priceLevel === p
                      ? 'bg-forest text-cream border-forest'
                      : 'bg-white text-forest border-sand hover:border-forest-soft'
                  }`}
                >
                  {t.priceLevels[p]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="budget-days">{t.days}</label>
            <input
              id="budget-days"
              type="number"
              min={1}
              max={365}
              className="field"
              value={days}
              onChange={(e) => setDays(Math.min(365, Math.max(1, Number(e.target.value) || 1)))}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="budget-flights">
              {t.flightsPerPerson} ({trip.currency})
            </label>
            <input
              id="budget-flights"
              type="number"
              min={0}
              className="field"
              value={flightsValue}
              onChange={(e) => setFlights(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted">
            <span className="px-2.5 py-1 rounded-full bg-cream">{t.styles[trip.style]}</span>
            <span className="px-2.5 py-1 rounded-full bg-cream">
              {t.travelers}: {trip.travelers}
            </span>
            {trip.destination && (
              <span className="px-2.5 py-1 rounded-full bg-cream">{trip.destination}</span>
            )}
          </div>
        </div>

        {/* Result */}
        <div className="p-6 card sm:p-8">
          <p className="field-label">{t.estimateTitle}</p>
          <p className="font-serif text-5xl font-semibold sm:text-6xl text-forest">{money(result.total)}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-sm text-muted">
            <span>
              <strong className="font-semibold text-forest">{money(result.perPerson)}</strong> {t.perPerson}
            </span>
            <span>
              <strong className="font-semibold text-forest">{money(result.perDay)}</strong> {t.perDay}
            </span>
          </div>

          {/* Budget comparison */}
          <div className="mt-6">
            {hasBudget ? (
              <>
                <div className="h-2 overflow-hidden rounded-full bg-cream-deep">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${diff >= 0 ? 'bg-forest' : 'bg-red-700'}`}
                    style={{ width: `${usage}%` }}
                  />
                </div>
                <p className={`mt-2 text-sm font-medium ${diff >= 0 ? 'text-forest-soft' : 'text-red-800'}`}>
                  {diff >= 0 ? t.withinBudget(money(diff)) : t.overBudget(money(-diff))}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">{t.noBudget}</p>
            )}
          </div>

          {/* Breakdown */}
          <div className="flex h-3 mt-8 overflow-hidden rounded-full">
            {result.lines.map((l) => (
              <div
                key={l.key}
                className={BAR_COLORS[l.key]}
                style={{ width: `${(l.amount / result.total) * 100}%` }}
                title={t.categories[l.key]}
              />
            ))}
          </div>
          <ul className="mt-5 divide-y divide-sand/70">
            {result.lines.map((l) => (
              <li key={l.key} className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-3 text-ink">
                  <span className={`w-2.5 h-2.5 rounded-full ${BAR_COLORS[l.key]}`} />
                  {t.categories[l.key]}
                </span>
                <span className="flex items-baseline gap-3">
                  <span className="text-xs text-muted tabular-nums">
                    {Math.round((l.amount / result.total) * 100)}%
                  </span>
                  <span className="font-medium tabular-nums text-forest">{money(l.amount)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="flex items-start gap-2 mt-5 text-xs text-muted">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {t.budgetDisclaimer}
          </p>
        </div>
      </div>

      <div>
        <h3 className="mb-4 font-serif text-2xl font-semibold text-forest">{t.aiBudgetReview}</h3>
        <ToolShell
          tool="budget"
          notesPlaceholder={t.pacePh}
          actionLabel={t.aiEstimate}
          requiresDestination
        />
      </div>
    </div>
  )
}
