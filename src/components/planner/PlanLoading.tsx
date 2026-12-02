import type { PlanStreamEvent } from '../../planner/types'
import type { PlannerDict } from '../../planner/i18n'

type Progress = Extract<PlanStreamEvent, { type: 'progress' }> | null

const STAGE_ORDER = ['start', 'destination', 'budget', 'itinerary', 'tips'] as const

export function PlanLoading({
  t,
  progress,
  totalDays,
  onCancel,
}: {
  t: PlannerDict
  progress: Progress
  totalDays: number
  onCancel: () => void
}) {
  const stage = progress?.stage ?? 'start'
  const label =
    stage === 'itinerary'
      ? t.loadingStages.itinerary(Math.min(progress?.day ?? 1, totalDays))
      : t.loadingStages[stage]

  // Rough completion: each stage has a share; the itinerary share grows day by day.
  const stageIndex = STAGE_ORDER.indexOf(stage)
  let percent = [6, 18, 32, 40, 94][stageIndex]
  if (stage === 'itinerary' && progress?.day) percent = 40 + Math.min(1, progress.day / totalDays) * 50

  return (
    <div
      className="flex flex-col items-center justify-center px-6 py-16 text-center card sm:py-20 fade-up"
      role="status"
      aria-live="polite"
    >
      <svg viewBox="0 0 420 140" className="w-full max-w-sm" aria-hidden>
        <path
          className="flight-path"
          d="M 20 120 C 120 10, 300 10, 400 120"
          fill="none"
          stroke="#b08d57"
          strokeWidth="2"
        />
        <circle cx="20" cy="120" r="6" fill="#1f3d31" />
        <circle cx="400" cy="120" r="6" fill="#1f3d31" />
        <circle cx="400" cy="120" r="12" fill="none" stroke="#1f3d31" strokeOpacity="0.25" />
        {/* Plane follows the flight path; SMIL keeps it aligned at any size */}
        <g>
          <path d="M-14 -3 L10 -3 L16 0 L10 3 L-14 3 Z M-2 -3 L-8 -14 L-3 -14 L6 -3 Z M-2 3 L-8 14 L-3 14 L6 3 Z M-14 -3 L-17 -8 L-13 -8 L-9 -3 Z M-14 3 L-17 8 L-13 8 L-9 3 Z" fill="#1f3d31" />
          <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" path="M 20 120 C 120 10, 300 10, 400 120" />
        </g>
      </svg>

      <h2 className="mt-6 font-serif text-3xl font-semibold sm:text-4xl text-forest">{t.loadingTitle}</h2>
      <p className="mt-3 text-base text-forest-soft min-h-[1.5rem]" key={label}>
        <span className="fade-up inline-block">{label}</span>
      </p>

      <div className="w-full max-w-sm mt-6">
        <div className="h-1.5 overflow-hidden rounded-full bg-cream-deep">
          <div
            className="h-full transition-all duration-700 ease-out rounded-full bg-forest"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-muted">{t.loadingNote}</p>
      </div>

      <button type="button" onClick={onCancel} className="mt-6 btn-ghost">
        {t.cancel}
      </button>
    </div>
  )
}
