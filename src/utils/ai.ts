import { createServerFn } from '@tanstack/react-start'
import { Anthropic } from '@anthropic-ai/sdk'
import { AI_MODEL } from './aiConfig'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const DEFAULT_SYSTEM_PROMPT = `You are TravelMate AI, a warm, knowledgeable and discreet travel concierge. You help travellers discover destinations, plan holidays, estimate budgets, pack smartly and travel respectfully like a local.

Guidelines:
- Be specific and practical: name real places, neighbourhoods, dishes, transport options and typical price ranges.
- Tailor every answer to the traveller's details (departure country, destination, dates/season, budget, number of travellers and travel style) whenever they are provided.
- Mention seasonality, weather, local holidays and crowd levels when relevant to the dates.
- Flag anything time-sensitive (visas, entry rules, prices, opening hours) as something to verify with official sources before travelling.
- Never invent booking confirmations, exact live prices or availability.

Formatting (Markdown):
- Use ## and ### headings to structure longer answers.
- Use bullet points for lists and numbered lists when order matters.
- Use **bold** for key names and important points, and > for callouts or insider tips.
- Use tables for comparisons and cost breakdowns.
- Keep paragraphs short and elegant. Avoid filler.`

const LANGUAGE_INSTRUCTIONS: Record<'en' | 'cs', string> = {
  en: 'Always respond in English.',
  cs: 'Always respond in Czech (čeština), using natural, fluent Czech. Keep place names in their commonly used Czech or local form.',
}

// Non-streaming implementation
export const genAIResponse = createServerFn({ method: 'POST', response: 'raw' })
  .inputValidator(
    (d: {
      messages: Array<Message>
      systemPrompt?: { value: string; enabled: boolean }
      language?: 'en' | 'cs'
    }) => d,
  )
  // .middleware([loggingMiddleware])
  .handler(async ({ data }) => {
    // Check for API key in environment variables
    // This should ONLY use server-side environment variables (no VITE_ prefix)
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey) {
      throw new Error(
        'Missing API key: Please set ANTHROPIC_API_KEY in your environment variables or .env file.'
      )
    }

    // Create Anthropic client with proper configuration
    // Don't set baseURL - Netlify AI Gateway will intercept requests to api.anthropic.com automatically
    const anthropic = new Anthropic({
      apiKey,
      // Add proper timeout to avoid connection issues
      timeout: 30000 // 30 seconds timeout
    })

    // Filter out error messages and empty messages
    const formattedMessages = data.messages
      .filter(
        (msg) =>
          msg.content.trim() !== '' &&
          !msg.content.startsWith('Sorry, I encountered an error'),
      )
      .map((msg) => ({
        role: msg.role,
        content: msg.content.trim(),
      }))

    if (formattedMessages.length === 0) {
      return new Response(JSON.stringify({ error: 'No valid messages to send' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const basePrompt = data.systemPrompt?.enabled
      ? `${DEFAULT_SYSTEM_PROMPT}\n\n${data.systemPrompt.value}`
      : DEFAULT_SYSTEM_PROMPT
    const systemPrompt = `${basePrompt}\n\n${LANGUAGE_INSTRUCTIONS[data.language ?? 'en']}`

    // Debug log to verify prompt layering (lengths only, to keep logs small)
    console.log('System Prompt Configuration:', {
      hasCustomPrompt: data.systemPrompt?.enabled,
      language: data.language ?? 'en',
      promptLength: systemPrompt.length,
    })

    try {
      const stream = await anthropic.messages.stream({
        model: AI_MODEL,
        max_tokens: 4096,
        system: systemPrompt,
        messages: formattedMessages,
      })

      // Transform the Anthropic stream to match the expected client format
      // The client reads chunks and expects each chunk to contain one complete JSON object
      const encoder = new TextEncoder()
      const transformedStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const event of stream) {
              // Only send content_block_delta events with text
              if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
                const chunk = {
                  type: 'content_block_delta',
                  delta: {
                    type: 'text_delta',
                    text: event.delta.text,
                  },
                }
                // Encode each JSON object as a separate chunk
                // This ensures the decoder can parse each chunk independently
                controller.enqueue(encoder.encode(JSON.stringify(chunk) + '\n'))
              }
            }
            controller.close()
          } catch (error) {
            console.error('Stream error:', error)
            // Send the error as a final NDJSON line so the client can show a useful message
            // instead of a generic network failure.
            const message = error instanceof Error ? error.message : 'Failed to get AI response'
            controller.enqueue(encoder.encode(JSON.stringify({ type: 'error', error: message }) + '\n'))
            controller.close()
          }
        },
      })

      return new Response(transformedStream, {
        headers: {
          'Content-Type': 'application/x-ndjson',
        },
      })
    } catch (error) {
      console.error('Error in genAIResponse:', error)
      
      // Error handling with specific messages
      let errorMessage = 'Failed to get AI response'
      let statusCode = 500
      
      if (error instanceof Error) {
        if (error.message.includes('rate limit')) {
          errorMessage = 'Rate limit exceeded. Please try again in a moment.'
        } else if (error.message.includes('Connection error') || error.name === 'APIConnectionError') {
          errorMessage = 'Connection to Anthropic API failed. Please check your internet connection and API key.'
          statusCode = 503 // Service Unavailable
        } else if (error.message.includes('authentication')) {
          errorMessage = 'Authentication failed. Please check your Anthropic API key.'
          statusCode = 401 // Unauthorized
        } else {
          errorMessage = error.message
        }
      }
      
      return new Response(JSON.stringify({ 
        error: errorMessage,
        details: error instanceof Error ? error.name : undefined
      }), {
        status: statusCode,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }) 