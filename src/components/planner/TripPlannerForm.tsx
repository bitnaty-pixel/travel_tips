import { useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertCircle, ArrowRight, Shuffle } from 'lucide-react'
import {
  CURRENCIES,
  LANGUAGES,
  TRAVELER_OPTIONS,
  TRAVEL_STYLES,
  type Currency,
  type PlanLanguage,
  type TravelStyle,
  type TravelerOption,
  type TripPlanRequest,
} from '../../planner/types'
import { tripDays, validateTripRequest, type FieldErrors } from '../../planner/validation'
import type { PlannerDict } from '../../planner/i18n'
import { TravelScene } from './TravelScene'

export interface PlannerFormState {
  departureCity: string
  destination: string
  surpriseMe: boolean
  departureDate: string
  returnDate: string
  budget: string
  currency: Currency
  travelers: TravelerOption | ''
  style: TravelStyle | ''
}

export const EMPTY_FORM: PlannerFormState = {
  departureCity: '',
  destination: '',
  surpriseMe: false,
  departureDate: '',
  returnDate: '',
  budget: '',
  currency: 'EUR',
  travelers: '',
  style: '',
}

/** The traveller's local date as YYYY-MM-DD. */
export const localToday = () => new Date().toLocaleDateString('en-CA')

export function toRequest(form: PlannerFormState, language: PlanLanguage): Partial<TripPlanRequest> {
  return {
    departureCity: form.departureCity,
    destination: form.surpriseMe ? '' : form.destination,
    surpriseMe: form.surpriseMe,
    departureDate: form.departureDate,
    returnDate: form.returnDate,
    budget: form.budget === '' ? (undefined as unknown as number) : Number(form.budget),
    currency: form.currency,
    travelers: (form.travelers || undefined) as TravelerOption,
    style: (form.style || undefined) as TravelStyle,
    language,
  }
}

// Order used to focus the first invalid field.
const FIELD_ORDER: Array<keyof TripPlanRequest> = [
  'departureCity',
  'destination',
  'departureDate',
  'returnDate',
  'budget',
  'currency',
  'travelers',
  'style',
  'language',
]

export function TripPlannerForm({
  t,
  form,
  setForm,
  language,
  onLanguageChange,
  serverErrors,
  onSubmit,
}: {
  t: PlannerDict
  form: PlannerFormState
  setForm: (updater: (f: PlannerFormState) => PlannerFormState) => void
  language: PlanLanguage
  onLanguageChange: (l: PlanLanguage) => void
  serverErrors: FieldErrors
  onSubmit: (request: TripPlanRequest) => void
}) {
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const today = localToday()

  const clientErrors = useMemo(() => validateTripRequest(toRequest(form, language), today), [form, language, today])
  // Show client errors once the user has tried to submit; server errors until the field is edited.
  const errors: FieldErrors = submitted ? { ...serverErrors, ...clientErrors } : serverErrors
  const errorCount = Object.keys(errors).length
  const days = tripDays(form.departureDate, form.returnDate)

  const update = <K extends keyof PlannerFormState>(key: K, value: PlannerFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(clientErrors).length > 0) {
      const first = FIELD_ORDER.find((k) => clientErrors[k])
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
      return
    }
    onSubmit(toRequest(form, language) as TripPlanRequest)
  }

  const err = (key: keyof TripPlanRequest) => (errors[key] ? t.validation[errors[key]!] : undefined)

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="p-6 card sm:p-10 shadow-lift">
      <div className="mb-8">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl text-forest">{t.formTitle}</h2>
        <p className="mt-1 text-sm text-muted">{t.formSubtitle}</p>
      </div>

      <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
        {/* 1. Departure city */}
        <Field id="departureCity" label={t.departureCity} required error={err('departureCity')}>
          <input
            id="departureCity"
            data-field="departureCity"
            className="field"
            autoComplete="address-level2"
            value={form.departureCity}
            placeholder={t.departureCityPh}
            maxLength={80}
            aria-invalid={!!errors.departureCity}
            aria-describedby={errors.departureCity ? 'departureCity-error' : undefined}
            onChange={(e) => update('departureCity', e.target.value)}
          />
        </Field>

        {/* 2. Destination + Surprise me */}
        <Field
          id="destination"
          label={t.destination}
          required={!form.surpriseMe}
          error={err('destination')}
          hint={form.surpriseMe ? t.surpriseMeHint : undefined}
        >
          <div className="flex gap-2">
            <input
              id="destination"
              data-field="destination"
              className="field disabled:bg-cream disabled:text-muted"
              value={form.surpriseMe ? '' : form.destination}
              placeholder={form.surpriseMe ? `✨ ${t.surpriseMe}` : t.destinationPh}
              disabled={form.surpriseMe}
              maxLength={80}
              aria-invalid={!!errors.destination}
              aria-describedby={errors.destination ? 'destination-error' : form.surpriseMe ? 'destination-hint' : undefined}
              onChange={(e) => update('destination', e.target.value)}
            />
            <button
              type="button"
              aria-pressed={form.surpriseMe}
              onClick={() => update('surpriseMe', !form.surpriseMe)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 text-sm font-medium rounded-xl border transition ${
                form.surpriseMe
                  ? 'bg-forest text-cream border-forest shadow-soft'
                  : 'bg-white text-forest border-sand hover:border-forest-soft'
              }`}
            >
              <Shuffle className={`w-4 h-4 ${form.surpriseMe ? 'text-gold' : 'text-moss'}`} />
              {t.surpriseMe}
            </button>
          </div>
        </Field>

        {/* 3. Dates */}
        <div className="grid grid-cols-2 gap-3">
          <Field id="departureDate" label={t.departureDate} required error={err('departureDate')}>
            <input
              id="departureDate"
              data-field="departureDate"
              type="date"
              className="field"
              min={today}
              value={form.departureDate}
              aria-invalid={!!errors.departureDate}
              aria-describedby={errors.departureDate ? 'departureDate-error' : undefined}
              onChange={(e) => {
                const value = e.target.value
                setForm((f) => ({
                  ...f,
                  departureDate: value,
                  // Keep the return date sensible when the departure moves past it.
                  returnDate: f.returnDate && value && f.returnDate < value ? value : f.returnDate,
                }))
              }}
            />
          </Field>
          <Field
            id="returnDate"
            label={t.returnDate}
            required
            error={err('returnDate')}
            badge={days && !errors.returnDate ? t.days(days) : undefined}
          >
            <input
              id="returnDate"
              data-field="returnDate"
              type="date"
              className="field"
              min={form.departureDate || today}
              value={form.returnDate}
              aria-invalid={!!errors.returnDate}
              aria-describedby={errors.returnDate ? 'returnDate-error' : undefined}
              onChange={(e) => update('returnDate', e.target.value)}
            />
          </Field>
        </div>

        {/* 4 + 5. Budget and currency */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <Field id="budget" label={t.budget} required error={err('budget')} hint={t.budgetHint}>
            <input
              id="budget"
              data-field="budget"
              type="number"
              inputMode="decimal"
              min={1}
              step="any"
              className="field"
              value={form.budget}
              placeholder={t.budgetPh}
              aria-invalid={!!errors.budget}
              aria-describedby={errors.budget ? 'budget-error' : 'budget-hint'}
              onChange={(e) => update('budget', e.target.value)}
            />
          </Field>
          <Field id="currency" label={t.currency} required error={err('currency')}>
            <select
              id="currency"
              data-field="currency"
              className="field !w-28"
              value={form.currency}
              onChange={(e) => update('currency', e.target.value as Currency)}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {/* 6. Travelers */}
        <Field id="travelers" label={t.travelers} required error={err('travelers')} as="fieldset">
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={t.travelers}>
            {TRAVELER_OPTIONS.map((opt, i) => (
              <Choice
                key={opt}
                dataField={i === 0 ? 'travelers' : undefined}
                checked={form.travelers === opt}
                invalid={!!errors.travelers}
                onSelect={() => update('travelers', opt)}
              >
                {t.travelerOptions[opt]}
              </Choice>
            ))}
          </div>
        </Field>

        {/* 8. Language */}
        <Field id="language" label={t.language} required error={err('language')} as="fieldset">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.language}>
            {LANGUAGES.map((l, i) => (
              <Choice
                key={l}
                dataField={i === 0 ? 'language' : undefined}
                checked={language === l}
                invalid={!!errors.language}
                onSelect={() => onLanguageChange(l)}
              >
                {t.languages[l]}
              </Choice>
            ))}
          </div>
        </Field>

        {/* 7. Travel style — with illustrations */}
        <div className="md:col-span-2">
          <Field id="style" label={t.style} required error={err('style')} as="fieldset">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-label={t.style}>
              {TRAVEL_STYLES.map((s, i) => {
                const active = form.style === s
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-field={i === 0 ? 'style' : undefined}
                    onClick={() => update('style', s)}
                    className={`group relative overflow-hidden text-left rounded-2xl border-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest/15 ${
                      active
                        ? 'border-forest shadow-lift'
                        : errors.style
                          ? 'border-red-300'
                          : 'border-sand/80 hover:border-sand-deep'
                    }`}
                  >
                    <TravelScene
                      style={s}
                      className="block w-full h-24 transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium ${
                        active ? 'bg-forest text-cream' : 'bg-white text-forest'
                      }`}
                    >
                      {t.styles[s]}
                      <span
                        className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                          active ? 'border-gold bg-gold' : 'border-sand-deep'
                        }`}
                      />
                    </span>
                  </button>
                )
              })}
            </div>
          </Field>
        </div>
      </div>

      <div className="flex flex-col items-start gap-4 pt-8 mt-8 border-t sm:flex-row sm:items-center sm:justify-between border-sand/70">
        <p className="text-sm text-red-800 min-h-[1.25rem]" role="alert">
          {errorCount > 0 && (
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {t.fixErrors(errorCount)}
            </span>
          )}
        </p>
        <button type="submit" className="btn-primary !px-7 !py-3.5 !text-base w-full sm:w-auto">
          {t.submit}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  badge,
  as = 'div',
  children,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  badge?: string
  as?: 'div' | 'fieldset'
  children: ReactNode
}) {
  const Wrapper = as
  const LabelTag = as === 'fieldset' ? 'legend' : 'label'
  return (
    <Wrapper className="min-w-0">
      <LabelTag className="field-label" {...(as === 'fieldset' ? {} : { htmlFor: id })}>
        {label}
        {required && <span className="ml-0.5 text-gold">*</span>}
        {badge && <span className="ml-2 font-medium tracking-normal normal-case text-gold">· {badge}</span>}
      </LabelTag>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 mt-1.5 text-xs text-red-800">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </Wrapper>
  )
}

function Choice({
  checked,
  invalid,
  onSelect,
  dataField,
  children,
}: {
  checked: boolean
  invalid: boolean
  onSelect: () => void
  dataField?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      data-field={dataField}
      onClick={onSelect}
      className={`py-2.5 text-sm font-medium rounded-xl border transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest/15 ${
        checked
          ? 'bg-forest text-cream border-forest shadow-soft'
          : invalid
            ? 'bg-white text-forest border-red-300'
            : 'bg-white text-forest border-sand hover:border-forest-soft'
      }`}
    >
      {children}
    </button>
  )
}
