import { generateTripPlan } from '../utils/tripPlan'
import type { PlanErrorCode, PlanStreamEvent, TripPlan, TripPlanRequest } from './types'
import type { FieldErrors } from './validation'

export class PlanError extends Error {
  constructor(
    public code: PlanErrorCode,
    message: string,
    public fields?: FieldErrors,
  ) {
    super(message)
  }
}

type Progress = Extract<PlanStreamEvent, { type: 'progress' }>

/** Calls the server function and resolves with the validated plan, reporting progress along the way. */
export async function requestTripPlan(
  request: TripPlanRequest,
  onProgress: (p: Progress) => void,
  signal?: AbortSignal,
): Promise<TripPlan> {
  let response: Response
  try {
    response = (await generateTripPlan({ data: request, signal })) as unknown as Response
  } catch (e) {
    if (signal?.aborted) throw e
    throw new PlanError('CONNECTION', e instanceof Error ? e.message : 'Network error')
  }

  if (!response.ok) {
    let body: Partial<Extract<PlanStreamEvent, { type: 'error' }>> = {}
    try {
      body = await response.json()
    } catch {
      // not JSON
    }
    throw new PlanError(body.code ?? 'UNKNOWN', body.message ?? `Request failed (${response.status})`, body.fields as FieldErrors)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new PlanError('UNKNOWN', 'Empty response')
  const decoder = new TextDecoder()
  let buffer = ''
  let plan: TripPlan | null = null

  const handle = (line: string) => {
    if (!line.trim()) return
    let event: PlanStreamEvent
    try {
      event = JSON.parse(line)
    } catch {
      console.error('Unparseable line from trip planner:', line)
      return
    }
    if (event.type === 'progress') onProgress(event)
    else if (event.type === 'result') plan = event.plan
    else if (event.type === 'error') throw new PlanError(event.code, event.message, event.fields as FieldErrors)
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      lines.forEach(handle)
    }
    handle(buffer)
  } catch (e) {
    if (e instanceof PlanError || signal?.aborted) throw e
    throw new PlanError('CONNECTION', e instanceof Error ? e.message : 'Connection lost')
  }

  if (!plan) throw new PlanError('INVALID_OUTPUT', 'No plan was returned')
  return plan
}

/** Plain-text version of the plan for the clipboard. */
export function planToText(plan: TripPlan, labels: {
  whyItFits: string
  highlights: string
  whereToStay: string
  gettingThere: string
  weather: string
  budget: string
  perPerson: string
  itinerary: string
  day: string
  morning: string
  afternoon: string
  evening: string
  tip: string
  practicalTips: string
}, formatMoney: (n: number) => string): string {
  const d = plan.destination
  const b = plan.budget
  const lines: string[] = [
    `${d.name}, ${d.country}`,
    d.tagline,
    '',
    `${labels.whyItFits}: ${d.whyItFits}`,
    `${labels.highlights}: ${d.highlights.join('; ')}`,
    `${labels.whereToStay}: ${d.bestAreasToStay.join('; ')}`,
    `${labels.gettingThere}: ${d.gettingThere}`,
    `${labels.weather}: ${d.weatherNote}`,
    '',
    `${labels.budget}: ${formatMoney(b.totalMin)} – ${formatMoney(b.totalMax)} (${labels.perPerson}: ${formatMoney(b.perPersonMin)} – ${formatMoney(b.perPersonMax)})`,
    ...b.breakdown.map((x) => `  • ${x.category}: ${formatMoney(x.min)} – ${formatMoney(x.max)}${x.note ? ` (${x.note})` : ''}`),
    b.advice,
    '',
    labels.itinerary.toUpperCase(),
  ]
  for (const day of plan.itinerary) {
    lines.push(
      '',
      `${labels.day} ${day.day} · ${day.date} — ${day.title}`,
      `  ${labels.morning}: ${day.morning}`,
      `  ${labels.afternoon}: ${day.afternoon}`,
      `  ${labels.evening}: ${day.evening}`,
    )
    if (day.tip) lines.push(`  ${labels.tip}: ${day.tip}`)
  }
  lines.push('', `${labels.practicalTips}:`, ...plan.practicalTips.map((t) => `  • ${t}`), '', plan.priceDisclaimer)
  return lines.join('\n')
}
