import type { TripProfile } from './TravelContext'
import { tripNights } from './TravelContext'

/** A compact, model-friendly description of the traveller's trip. */
export function tripContext(trip: TripProfile): string {
  const nights = tripNights(trip)
  const lines = [
    `- Departure country: ${trip.departure || 'not specified'}`,
    `- Destination: ${trip.destination || 'not decided yet'}`,
    `- Travel dates: ${
      trip.startDate && trip.endDate
        ? `${trip.startDate} to ${trip.endDate}${nights ? ` (${nights} nights)` : ''}`
        : trip.startDate
          ? `from ${trip.startDate}`
          : 'flexible / not specified'
    }`,
    `- Total budget: ${trip.budget ? `${trip.budget} ${trip.currency} for the whole group` : 'not specified'}`,
    `- Number of travellers: ${trip.travelers}`,
    `- Travel style: ${trip.style}`,
  ]
  return `Traveller's trip profile:\n${lines.join('\n')}`
}

export type ToolId = 'finder' | 'planner' | 'tips' | 'packing' | 'budget'

const TOOL_INSTRUCTIONS: Record<ToolId, string> = {
  finder: `TASK: Destination Finder.
Recommend 5 destinations that best match the traveller's profile, season, budget and travel style, reachable sensibly from their departure country. If a destination is already given, treat it as a preference (region/country) and suggest specific places within or near it, plus one or two alternatives.
For each destination use a "## <number>. <Place>, <Country>" heading, then:
- one evocative sentence on why it fits this traveller,
- **Best for:**, **Weather in their dates:**, **Getting there:** (from their departure country, approx. travel time),
- **Estimated cost:** per person per day for their style,
- **Don't miss:** 2–3 highlights.
Finish with a short comparison table (Destination | Vibe | Cost level | Travel time) and a one-line top pick.`,

  planner: `TASK: AI Travel Planner.
Create a day-by-day itinerary for the traveller's destination and dates (if no dates, assume 5 days). Match the pace and choices to their travel style and budget.
Start with a 2–3 sentence overview, then for each day a "## Day N — <theme>" heading with **Morning**, **Afternoon** and **Evening** bullets (specific places, neighbourhoods and restaurants or food types; walking/transport hints). Add a "> Insider tip" callout on most days.
End with "## Practical notes": where to stay (2–3 areas suited to their style), getting around, and booking-ahead advice.`,

  tips: `TASK: Local Travel Tips.
Give insider, practical local tips for the traveller's destination, tailored to their dates and style. Use these sections:
## Etiquette & culture
## Getting around
## Money & tipping (local currency, cards vs cash, typical tipping, approximate prices of a coffee, a meal and public transport)
## Safety & scams to avoid
## Food & drink (must-try dishes and where locals eat)
## Useful phrases (a table: English | Local language | Pronunciation — translate the English column if responding in another language)
## Seasonal notes for their dates
Keep each section to 3–6 crisp bullets.`,

  packing: `TASK: Packing List Generator.
Create a packing list for the traveller's destination, dates/season, trip length and style.
STRICT FORMAT — output only Markdown in this exact shape, with no introduction, no tables, no closing remarks and no nested bullets:
## <Category name>
- <item> (quantity or short note if useful)
Use 6–9 categories such as Documents & money, Clothing, Footwear, Toiletries, Health, Tech, Style-specific gear, Extras. 4–10 items per category. Tailor quantities to the trip length.`,

  budget: `TASK: Travel budget estimate.
Estimate a realistic budget for this trip at the traveller's destination, in their currency, for their style, group size and trip length (assume 7 nights if no dates).
Provide a Markdown table: Category | Per person per day | Whole group, total — covering accommodation, food & drinks, local transport, activities, return travel from their departure country, and insurance/buffer. Then give the grand total, compare it with their stated budget, and list 4–6 concrete money-saving or splurge-worthy tips specific to the destination.`,
}

export function buildToolRequest(tool: ToolId, trip: TripProfile, notes: string) {
  const instructions = `${TOOL_INSTRUCTIONS[tool]}\n\n${tripContext(trip)}`
  const userMessage = notes.trim()
    ? `Please prepare this for my trip. Additional wishes: ${notes.trim()}`
    : 'Please prepare this for my trip.'
  return { instructions, userMessage }
}

export function chatInstructions(trip: TripProfile): string {
  return `You are chatting with a traveller. Use their trip profile as context when relevant, but answer exactly what they ask. Keep replies focused and conversational.\n\n${tripContext(trip)}`
}
