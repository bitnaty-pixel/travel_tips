import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { SettingsDialog } from '../components'
import { AppHeader } from '../components/travel/AppHeader'
import { TravelScene } from '../components/planner/TravelScene'
import { PlanLoading } from '../components/planner/PlanLoading'
import { TripPlanResult } from '../components/planner/TripPlanResult'
import { EMPTY_FORM, TripPlannerForm, type PlannerFormState } from '../components/planner/TripPlannerForm'
import { useTravel } from '../travel/TravelContext'
import { plannerDictionaries } from '../planner/i18n'
import { PlanError, requestTripPlan } from '../planner/client'
import { tripDays, type FieldErrors } from '../planner/validation'
import type { PlanErrorCode, PlanStreamEvent, TripPlan, TripPlanRequest } from '../planner/types'

type Status =
  | { kind: 'form' }
  | { kind: 'loading'; request: TripPlanRequest; progress: Extract<PlanStreamEvent, { type: 'progress' }> | null }
  | { kind: 'result'; request: TripPlanRequest; plan: TripPlan }
  | { kind: 'error'; request: TripPlanRequest; code: PlanErrorCode }

function PlanPage() {
  const { lang, setLang } = useTravel()
  const t = plannerDictionaries[lang]
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [form, setFormState] = useState<PlannerFormState>(EMPTY_FORM)
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>({ kind: 'form' })
  const abortRef = useRef<AbortController | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  // Bring the new state into view (but not on first render).
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [status.kind])

  const setForm = (updater: (f: PlannerFormState) => PlannerFormState) => {
    setFormState(updater)
    setServerErrors({}) // server-side field errors go away once the user edits
  }

  const generate = async (request: TripPlanRequest) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setServerErrors({})
    setStatus({ kind: 'loading', request, progress: null })

    try {
      const plan = await requestTripPlan(
        request,
        (progress) =>
          setStatus((s) => (s.kind === 'loading' && abortRef.current === controller ? { ...s, progress } : s)),
        controller.signal,
      )
      if (abortRef.current === controller) setStatus({ kind: 'result', request, plan })
    } catch (e) {
      if (controller.signal.aborted) return
      const err = e instanceof PlanError ? e : new PlanError('UNKNOWN', String(e))
      console.error('Trip plan error:', err.code, err.message)
      if (err.code === 'INVALID_INPUT' && err.fields) {
        setServerErrors(err.fields)
        setStatus({ kind: 'form' })
      } else {
        setStatus({ kind: 'error', request, code: err.code })
      }
    }
  }

  const cancel = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setStatus({ kind: 'form' })
  }

  const heroStyle = form.style || 'beach'

  return (
    <div className="min-h-screen bg-cream">
      <AppHeader onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Hero — only alongside the form; results have their own destination hero */}
      {status.kind === 'form' && (
      <section className="relative overflow-hidden border-b border-sand/60 bg-gradient-to-b from-[#fbf8f2] to-cream">
        <div className="grid items-center gap-10 px-5 py-12 mx-auto max-w-7xl sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:py-20">
          <div className="fade-up">
            <p className="text-xs font-semibold tracking-[0.3em] uppercase text-gold">{t.eyebrow}</p>
            <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl text-forest">
              {t.title}
            </h1>
            <p className="max-w-xl mt-6 text-base leading-relaxed sm:text-lg text-muted">{t.subtitle}</p>
          </div>
          <div className="relative fade-up">
            <div className="absolute -inset-3 rounded-[2.5rem] border border-sand/70 rotate-2" aria-hidden />
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift aspect-[4/3] bg-cream-deep">
              {/* Re-mount on style change for a soft cross-fade */}
              <div key={heroStyle} className="absolute inset-0 fade-up">
                <TravelScene style={heroStyle} title={t.styles[heroStyle]} className="w-full h-full" />
              </div>
              <span className="absolute px-3 py-1.5 text-xs font-medium rounded-full bottom-4 left-4 bg-white/85 text-forest backdrop-blur">
                {t.styles[heroStyle]}
              </span>
            </div>
          </div>
        </div>
      </section>
      )}

      <main ref={contentRef} className="px-5 py-8 mx-auto sm:py-12 max-w-7xl sm:px-8 scroll-mt-20">
        {status.kind === 'form' && (
          <TripPlannerForm
            t={t}
            form={form}
            setForm={setForm}
            language={lang}
            onLanguageChange={setLang}
            serverErrors={serverErrors}
            onSubmit={generate}
          />
        )}

        {status.kind === 'loading' && (
          <PlanLoading
            t={t}
            progress={status.progress}
            totalDays={tripDays(status.request.departureDate, status.request.returnDate) ?? 1}
            onCancel={cancel}
          />
        )}

        {status.kind === 'error' && (
          <div className="max-w-2xl p-8 mx-auto text-center card sm:p-12 fade-up" role="alert">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-50 text-red-800">
              <AlertTriangle className="w-6 h-6" />
            </span>
            <h2 className="mt-5 font-serif text-3xl font-semibold text-forest">{t.errorTitle}</h2>
            <p className="mt-3 leading-relaxed text-ink">{t.errors[status.code]}</p>
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              <button type="button" className="btn-primary" onClick={() => generate(status.request)}>
                <RotateCcw className="w-4 h-4" /> {t.tryAgain}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setStatus({ kind: 'form' })}>
                {t.editTrip}
              </button>
            </div>
          </div>
        )}

        {status.kind === 'result' && (
          <TripPlanResult
            plan={status.plan}
            request={status.request}
            t={t}
            onEdit={() => setStatus({ kind: 'form' })}
            onNew={() => {
              setFormState(EMPTY_FORM)
              setStatus({ kind: 'form' })
            }}
          />
        )}
      </main>

      <footer className="border-t border-sand bg-cream-deep no-print">
        <div className="px-5 py-8 mx-auto text-xs text-center max-w-7xl sm:px-8 text-muted">{t.estimatesNote}</div>
      </footer>

      <SettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  )
}

export const Route = createFileRoute('/plan')({
  component: PlanPage,
  head: () => ({
    meta: [
      { title: 'TravelMate AI — Trip planner' },
      {
        name: 'description',
        content: 'Plan a trip with TravelMate AI: destination recommendation, estimated budget and a day-by-day itinerary.',
      },
    ],
  }),
})
