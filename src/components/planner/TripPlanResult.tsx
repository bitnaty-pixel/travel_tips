import { useState } from 'react'
import {
  CalendarDays,
  Check,
  Cloud,
  Copy,
  Info,
  MapPin,
  Moon,
  Pencil,
  Plane,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TripPlan, TripPlanRequest } from '../../planner/types'
import type { PlannerDict } from '../../planner/i18n'
import { planToText } from '../../planner/client'
import { TravelScene } from './TravelScene'

const VERDICT_STYLES: Record<TripPlan['budget']['verdict'], string> = {
  comfortable: 'bg-forest/10 text-forest',
  tight: 'bg-gold/15 text-[#7a5d2e]',
  over: 'bg-red-100 text-red-800',
}

export function TripPlanResult({
  plan,
  request,
  t,
  onEdit,
  onNew,
}: {
  plan: TripPlan
  request: TripPlanRequest
  t: PlannerDict
  onEdit: () => void
  onNew: () => void
}) {
  const locale = request.language === 'cs' ? 'cs-CZ' : 'en-GB'
  const money = (n: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: request.currency, maximumFractionDigits: 0 }).format(
      Math.round(n),
    )
  const date = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
    new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planToText(plan, t, money))
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    setTimeout(() => setCopyState('idle'), 2000)
  }

  const d = plan.destination
  const b = plan.budget
  const maxBreakdown = Math.max(...b.breakdown.map((x) => x.max), 1)
  const budgetMax = Math.max(b.totalMax, request.budget) * 1.05

  return (
    <div className="space-y-8 fade-up">
      {/* Destination hero */}
      <section className="relative overflow-hidden card !rounded-[2rem]">
        <TravelScene style={request.style} className="absolute inset-0 w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/60 to-forest-deep/5" />
        <div className="relative flex flex-col justify-end min-h-[340px] sm:min-h-[400px] p-6 sm:p-10">
          <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-gold">{t.yourDestination}</p>
          <h2 className="mt-2 font-serif text-5xl font-semibold leading-none sm:text-7xl text-cream">{d.name}</h2>
          <p className="flex items-center gap-1.5 mt-2 text-sm text-cream/80">
            <MapPin className="w-4 h-4" /> {d.country}
          </p>
          <p className="max-w-2xl mt-4 font-serif text-xl italic sm:text-2xl text-cream/95">{d.tagline}</p>
          <div className="flex flex-wrap gap-2 mt-6 text-xs">
            <Chip icon={CalendarDays}>
              {date(request.departureDate)} – {date(request.returnDate)} · {t.days(plan.itinerary.length)}
            </Chip>
            <Chip icon={Users}>{t.travelerOptions[request.travelers]}</Chip>
            <Chip icon={Sparkles}>{t.styles[request.style]}</Chip>
            <Chip icon={Plane}>{request.departureCity}</Chip>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 no-print">
        <button type="button" onClick={copy} className="btn-primary" aria-live="polite">
          {copyState === 'copied' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copyState === 'copied' ? t.copied : copyState === 'failed' ? t.copyFailed : t.copyItinerary}
        </button>
        <button type="button" onClick={onEdit} className="btn-ghost">
          <Pencil className="w-4 h-4" /> {t.editTrip}
        </button>
        <button type="button" onClick={onNew} className="btn-ghost">
          <RotateCcw className="w-4 h-4" /> {t.planAnother}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        {/* Destination details */}
        <section className="p-6 card sm:p-8">
          <h3 className="section-title">{t.whyItFits}</h3>
          <p className="mt-3 leading-relaxed text-ink">{d.whyItFits}</p>

          <div className="grid gap-6 mt-8 sm:grid-cols-2">
            <div>
              <h4 className="field-label">{t.highlights}</h4>
              <ul className="space-y-2">
                {d.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5 text-sm text-ink">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="field-label">{t.whereToStay}</h4>
              <ul className="space-y-2">
                {d.bestAreasToStay.map((a) => (
                  <li key={a} className="flex gap-2.5 text-sm text-ink">
                    <MapPin className="w-4 h-4 mt-0.5 text-moss shrink-0" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-4 mt-8 sm:grid-cols-2">
            <InfoTile icon={Plane} title={t.gettingThere} text={d.gettingThere} />
            <InfoTile icon={Cloud} title={t.weather} text={d.weatherNote} />
          </div>
        </section>

        {/* Budget */}
        <section className="p-6 card sm:p-8">
          <h3 className="section-title">{t.budgetTitle}</h3>
          <p className="mt-4 font-serif text-4xl font-semibold leading-tight text-forest">
            {money(b.totalMin)} – {money(b.totalMax)}
          </p>
          <p className="mt-1 text-sm text-muted">
            {money(b.perPersonMin)} – {money(b.perPersonMax)} {t.perPerson}
          </p>

          <span className={`inline-flex mt-4 px-3 py-1 text-xs font-semibold rounded-full ${VERDICT_STYLES[b.verdict]}`}>
            {t.verdict[b.verdict]}
          </span>

          {/* Estimate range vs. the traveller's budget */}
          <div className="relative h-3 mt-6 rounded-full bg-cream-deep" aria-hidden>
            <div
              className="absolute h-full rounded-full bg-forest/70"
              style={{ left: `${(b.totalMin / budgetMax) * 100}%`, width: `${((b.totalMax - b.totalMin) / budgetMax) * 100}%` }}
            />
            <div
              className="absolute w-0.5 -top-1.5 h-6 bg-gold"
              style={{ left: `${(request.budget / budgetMax) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            <span className="inline-block w-2.5 h-0.5 mr-1.5 align-middle bg-gold" />
            {t.yourBudget}: <strong className="font-semibold text-forest">{money(request.budget)}</strong>
          </p>

          <ul className="mt-6 space-y-3">
            {b.breakdown.map((x) => (
              <li key={x.category}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink">{x.category}</span>
                  <span className="font-medium whitespace-nowrap tabular-nums text-forest">
                    {money(x.min)} – {money(x.max)}
                  </span>
                </div>
                <div className="h-1 mt-1.5 overflow-hidden rounded-full bg-cream-deep">
                  <div className="h-full rounded-full bg-moss" style={{ width: `${(x.max / maxBreakdown) * 100}%` }} />
                </div>
                {x.note && <p className="mt-1 text-xs text-muted">{x.note}</p>}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm leading-relaxed text-ink">{b.advice}</p>
          <p className="flex items-start gap-2 p-3 mt-5 text-xs rounded-xl bg-cream text-muted">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {t.estimatesNote}
          </p>
        </section>
      </div>

      {/* Itinerary */}
      <section>
        <h3 className="mb-5 font-serif text-3xl font-semibold sm:text-4xl text-forest">{t.itinerary}</h3>
        <ol className="relative space-y-5 sm:pl-10">
          <span className="absolute top-2 bottom-2 left-[15px] w-px bg-sand-deep hidden sm:block" aria-hidden />
          {plan.itinerary.map((day) => (
            <li key={day.day} className="relative">
              <span className="absolute -left-10 top-6 hidden sm:flex items-center justify-center w-8 h-8 text-xs font-semibold rounded-full bg-forest text-cream ring-4 ring-cream">
                {day.day}
              </span>
              <article className="p-5 card sm:p-7">
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-serif text-2xl font-semibold text-forest">
                    <span className="sm:hidden text-gold">{day.day}. </span>
                    {day.title}
                  </h4>
                  <span className="text-xs font-medium tracking-wider uppercase text-muted">
                    {t.day} {day.day} · {date(day.date)}
                  </span>
                </header>
                <div className="grid gap-4 mt-4 md:grid-cols-3">
                  <Slot icon={Sunrise} label={t.morning} text={day.morning} />
                  <Slot icon={Sun} label={t.afternoon} text={day.afternoon} />
                  <Slot icon={Moon} label={t.evening} text={day.evening} />
                </div>
                {day.tip && (
                  <p className="pl-4 mt-4 text-sm italic border-l-2 border-gold text-forest-soft">
                    <strong className="not-italic font-semibold">{t.tip}:</strong> {day.tip}
                  </p>
                )}
              </article>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="p-6 card sm:p-8">
          <h3 className="section-title">{t.practicalTips}</h3>
          <ul className="mt-4 space-y-2.5">
            {plan.practicalTips.map((tip) => (
              <li key={tip} className="flex gap-2.5 text-sm text-ink">
                <Check className="w-4 h-4 mt-0.5 text-moss shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
        {plan.alternatives.length > 0 && (
          <section className="p-6 card sm:p-8">
            <h3 className="section-title">{t.alternatives}</h3>
            <ul className="mt-4 space-y-4">
              {plan.alternatives.map((a) => (
                <li key={a.name}>
                  <p className="font-serif text-xl font-semibold text-forest">
                    {a.name}, <span className="text-moss">{a.country}</span>
                  </p>
                  <p className="text-sm text-ink">{a.reason}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        {plan.priceDisclaimer}
      </p>
    </div>
  )
}

function Chip({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-cream backdrop-blur-sm border border-white/15">
      <Icon className="w-3.5 h-3.5 text-gold" />
      {children}
    </span>
  )
}

function InfoTile({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="p-4 rounded-2xl bg-cream/70">
      <p className="flex items-center gap-2 field-label !mb-1">
        <Icon className="w-3.5 h-3.5" /> {title}
      </p>
      <p className="text-sm leading-relaxed text-ink">{text}</p>
    </div>
  )
}

function Slot({ icon: Icon, label, text }: { icon: LucideIcon; label: string; text: string }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-moss">
        <Icon className="w-3.5 h-3.5" /> {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-ink">{text}</p>
    </div>
  )
}
