import { createServerFn } from '@tanstack/react-start'
import { Anthropic } from '@anthropic-ai/sdk'
import { AI_MODEL } from './aiConfig'
import { checkTripPlan, tripDays, validateTripRequest } from '../planner/validation'
import type {
  PlanErrorCode,
  PlanStreamEvent,
  TripPlan,
  TripPlanRequest,
} from '../planner/types'

const TOOL_NAME = 'submit_trip_plan'

const str = { type: 'string' } as const
const num = { type: 'number', minimum: 0 } as const
const strList = (description: string, minItems = 1, maxItems = 8) =>
  ({ type: 'array', items: str, minItems, maxItems, description }) as const

/** JSON schema the model must fill in. Keys stay in English; values are written in the requested language. */
const TRIP_PLAN_TOOL: Anthropic.Tool = {
  name: TOOL_NAME,
  description:
    'Submit the complete personalised trip plan. Call this exactly once with every field filled in.',
  input_schema: {
    type: 'object',
    additionalProperties: false,
    required: ['destination', 'alternatives', 'budget', 'itinerary', 'practicalTips', 'priceDisclaimer'],
    properties: {
      destination: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'country', 'tagline', 'whyItFits', 'highlights', 'bestAreasToStay', 'weatherNote', 'gettingThere'],
        properties: {
          name: { type: 'string', description: 'City or region name' },
          country: str,
          tagline: { type: 'string', description: 'One evocative line, max 12 words' },
          whyItFits: { type: 'string', description: '2-3 sentences on why it suits this traveller, season and budget' },
          highlights: strList('3-6 must-see or must-do experiences', 3, 6),
          bestAreasToStay: strList('2-3 neighbourhoods/areas suited to the travel style (areas only, never claim hotel availability)', 2, 3),
          weatherNote: { type: 'string', description: 'Typical weather for the travel dates' },
          gettingThere: {
            type: 'string',
            description: 'Typical ways to travel from the departure city and approximate journey time. No specific fares, flight numbers or schedules.',
          },
        },
      },
      alternatives: {
        type: 'array',
        minItems: 0,
        maxItems: 2,
        description: 'Up to two alternative destinations',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['name', 'country', 'reason'],
          properties: { name: str, country: str, reason: str },
        },
      },
      budget: {
        type: 'object',
        additionalProperties: false,
        required: ['currency', 'totalMin', 'totalMax', 'perPersonMin', 'perPersonMax', 'breakdown', 'verdict', 'advice'],
        properties: {
          currency: { type: 'string', description: 'ISO currency code requested by the traveller' },
          totalMin: { ...num, description: 'Low estimate for the whole group, whole trip' },
          totalMax: { ...num, description: 'High estimate for the whole group, whole trip' },
          perPersonMin: num,
          perPersonMax: num,
          breakdown: {
            type: 'array',
            minItems: 4,
            maxItems: 7,
            description:
              'Whole-group estimate ranges per category: return travel, accommodation, food & drink, local transport, activities, extras/buffer',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['category', 'min', 'max', 'note'],
              properties: { category: str, min: num, max: num, note: { type: 'string', description: 'Short assumption behind the range' } },
            },
          },
          verdict: {
            type: 'string',
            enum: ['comfortable', 'tight', 'over'],
            description: "How the traveller's stated budget compares with the estimate",
          },
          advice: { type: 'string', description: '1-3 sentences: how to make the budget work or where to splurge' },
        },
      },
      itinerary: {
        type: 'array',
        minItems: 1,
        description: 'Exactly one entry per calendar day of the trip, in order, including arrival and departure days',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['day', 'title', 'morning', 'afternoon', 'evening', 'tip'],
          properties: {
            day: { type: 'integer', minimum: 1 },
            title: { type: 'string', description: 'Short theme for the day' },
            morning: str,
            afternoon: str,
            evening: str,
            tip: { type: 'string', description: 'One insider tip for the day' },
          },
        },
      },
      practicalTips: strList('3-6 practical tips: local transport, money, etiquette, safety, booking ahead', 3, 6),
      priceDisclaimer: {
        type: 'string',
        description: 'One sentence reminding that all costs are estimates and live prices/availability must be checked',
      },
    },
  },
}

const TRAVELER_TEXT: Record<TripPlanRequest['travelers'], string> = {
  '1': '1 traveller (solo)',
  '2': '2 travellers',
  '3-4': '3–4 travellers (budget for 4 people)',
  '5+': '5 or more travellers (budget for 5 people)',
}

const STYLE_TEXT: Record<TripPlanRequest['style'], string> = {
  beach: 'Beach & relaxation',
  adventure: 'Adventure',
  luxury: 'Luxury',
  culture: 'Culture & food',
  budget: 'Budget',
}

const SYSTEM_PROMPT = `You are TravelMate AI, an expert travel planner. You create realistic, personalised trip plans and always deliver them by calling the ${TOOL_NAME} tool exactly once.

Rules:
- Recommend real places only, and make the itinerary geographically sensible (no zig-zagging, realistic travel times, a lighter arrival and departure day).
- Match the season of the travel dates, the travel style, the group size and the budget.
- All money values are ESTIMATED typical price RANGES in the traveller's currency, based on general knowledge. You do not have access to live data.
- NEVER state or imply live flight prices, specific fares, flight numbers, schedules, seat or hotel availability, or booking confirmations. Do not name a hotel as available; recommend neighbourhoods instead.
- Compare the estimate with the stated budget honestly in "verdict" and "advice".
- Write every text value in the requested language. Keep JSON keys exactly as defined.`

function buildUserMessage(req: TripPlanRequest, days: number): string {
  const destinationLine = req.surpriseMe
    ? 'Destination: SURPRISE ME — choose the single best destination for this traveller (reachable from the departure city, great for the style and season, realistic for the budget). Avoid the most obvious clichés when a better-fitting option exists.'
    : `Destination: ${req.destination}`
  const language = req.language === 'cs' ? 'Czech (čeština)' : 'English'
  return [
    'Plan this trip:',
    `Departure city: ${req.departureCity}`,
    destinationLine,
    `Dates: ${req.departureDate} to ${req.returnDate} (${days} days; the itinerary must have exactly ${days} entries)`,
    `Total budget for the whole group: ${req.budget} ${req.currency}`,
    `Travellers: ${TRAVELER_TEXT[req.travelers]}`,
    `Travel style: ${STYLE_TEXT[req.style]}`,
    `Language for all text values: ${language}`,
    `Use ${req.currency} for every amount.`,
  ].join('\n')
}

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Server-controlled values override anything the model might get wrong. */
function normalizePlan(plan: TripPlan, req: TripPlanRequest): TripPlan {
  return {
    ...plan,
    alternatives: (plan.alternatives ?? []).slice(0, 2),
    budget: { ...plan.budget, currency: req.currency },
    itinerary: plan.itinerary.map((d, i) => ({ ...d, day: i + 1, date: addDays(req.departureDate, i) })),
  }
}

function classifyError(error: unknown): { code: PlanErrorCode; message: string } {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError)
    return { code: 'AUTH', message: 'The AI service rejected the API key.' }
  if (error instanceof Anthropic.RateLimitError)
    return { code: 'RATE_LIMIT', message: 'Too many requests right now.' }
  if (error instanceof Anthropic.APIConnectionTimeoutError)
    return { code: 'TIMEOUT', message: 'The AI service took too long to respond.' }
  if (error instanceof Anthropic.APIConnectionError)
    return { code: 'CONNECTION', message: 'Could not reach the AI service.' }
  if (error instanceof Anthropic.InternalServerError)
    return { code: 'OVERLOADED', message: 'The AI service is temporarily unavailable.' }
  if (error instanceof Anthropic.APIError)
    return { code: 'UNKNOWN', message: `AI service error (${error.status ?? 'unknown'}).` }
  return { code: 'UNKNOWN', message: error instanceof Error ? error.message : 'Unexpected error.' }
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/**
 * Generates a structured trip plan. Streams NDJSON `PlanStreamEvent`s:
 * progress events while Claude writes the plan, then one `result` (or `error`) event.
 */
export const generateTripPlan = createServerFn({ method: 'POST', response: 'raw' })
  .inputValidator((d: TripPlanRequest) => d)
  .handler(async ({ data }) => {
    // Allow one day of slack so travellers ahead of UTC aren't rejected for "today".
    const errors = validateTripRequest(data, addDays(new Date().toISOString().slice(0, 10), -1))
    if (Object.keys(errors).length > 0) {
      return json(
        { type: 'error', code: 'INVALID_INPUT', message: 'Please check the highlighted fields.', fields: errors },
        400,
      )
    }

    const req: TripPlanRequest = {
      ...data,
      departureCity: data.departureCity.trim(),
      destination: data.surpriseMe ? '' : data.destination.trim(),
      budget: Number(data.budget),
    }
    const days = tripDays(req.departureDate, req.returnDate)!

    // Same server-side key as the chat; Netlify AI Gateway injects/intercepts it when deployed.
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return json({ type: 'error', code: 'CONFIG', message: 'ANTHROPIC_API_KEY is not configured on the server.' }, 500)
    }
    const anthropic = new Anthropic({ apiKey, timeout: 120_000 })

    const encoder = new TextEncoder()
    const body = new ReadableStream({
      async start(controller) {
        const send = (event: PlanStreamEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'))
        let lastProgress = ''

        try {
          const stream = anthropic.messages.stream({
            model: AI_MODEL,
            max_tokens: 16000,
            system: SYSTEM_PROMPT,
            tools: [TRIP_PLAN_TOOL],
            tool_choice: { type: 'tool', name: TOOL_NAME },
            messages: [{ role: 'user', content: buildUserMessage(req, days) }],
          })

          // Report which part of the plan is being written (keeps the connection alive, drives the loader).
          stream.on('inputJson', (_delta, snapshot) => {
            const s = (snapshot ?? {}) as Partial<TripPlan>
            let event: PlanStreamEvent = { type: 'progress', stage: 'destination' }
            if (s.practicalTips) event = { type: 'progress', stage: 'tips' }
            else if (s.itinerary) event = { type: 'progress', stage: 'itinerary', day: Math.max(1, s.itinerary.length) }
            else if (s.budget) event = { type: 'progress', stage: 'budget' }
            const key = JSON.stringify(event)
            if (key !== lastProgress) {
              lastProgress = key
              send(event)
            }
          })

          const message = await stream.finalMessage()

          if (message.stop_reason === 'refusal') {
            send({ type: 'error', code: 'REFUSAL', message: 'The AI could not plan this trip.' })
          } else if (message.stop_reason === 'max_tokens') {
            send({ type: 'error', code: 'INVALID_OUTPUT', message: 'The plan was too long to finish.' })
          } else {
            const toolUse = message.content.find(
              (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use' && b.name === TOOL_NAME,
            )
            const problems = toolUse ? checkTripPlan(toolUse.input, days) : ['no tool call']
            if (!toolUse || problems.length > 0) {
              console.error('Trip plan failed validation:', problems)
              send({ type: 'error', code: 'INVALID_OUTPUT', message: 'The AI returned an incomplete plan.' })
            } else {
              const plan = normalizePlan(toolUse.input as TripPlan, req)
              if (plan.itinerary.length !== days) {
                console.warn(`Itinerary has ${plan.itinerary.length} days, expected ${days}`)
              }
              send({ type: 'result', plan })
            }
          }
        } catch (error) {
          console.error('Error in generateTripPlan:', error)
          send({ type: 'error', ...classifyError(error) })
        } finally {
          controller.close()
        }
      },
    })

    return new Response(body, { headers: { 'Content-Type': 'application/x-ndjson' } })
  })
