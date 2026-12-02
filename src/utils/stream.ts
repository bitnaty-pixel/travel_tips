import { genAIResponse, type Message } from './ai'

export interface StreamOptions {
  messages: Array<Pick<Message, 'id' | 'role' | 'content'>>
  /** Extra instructions layered on top of the default travel system prompt. */
  instructions?: string
  language?: 'en' | 'cs'
  /** Called with each text delta as it arrives. */
  onText: (text: string) => void
  signal?: AbortSignal
}

/**
 * Calls the existing `genAIResponse` server function and reads its NDJSON stream.
 * Resolves with the full text once the stream ends (or is aborted).
 */
export async function streamAIResponse({
  messages,
  instructions,
  language,
  onText,
  signal,
}: StreamOptions): Promise<string> {
  const response = (await genAIResponse({
    data: {
      messages: messages.map(({ id, role, content }) => ({ id, role, content })),
      systemPrompt: instructions ? { value: instructions, enabled: true } : undefined,
      language,
    },
  })) as unknown as Response

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      if (body?.error) message = body.error
    } catch {
      // body was not JSON
    }
    throw new Error(message)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No reader found in response')

  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  const onAbort = () => reader.cancel().catch(() => {})
  signal?.addEventListener('abort', onAbort)

  const handleLine = (line: string) => {
    if (!line.trim()) return
    let json: any
    try {
      json = JSON.parse(line)
    } catch (e) {
      console.error('Error parsing streaming response:', e, 'Line:', line)
      return
    }
    if (json.type === 'content_block_delta' && json.delta?.text) {
      full += json.delta.text
      onText(json.delta.text)
    } else if (json.type === 'error') {
      throw new Error(json.error || 'Failed to get AI response')
    }
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      lines.forEach(handleLine)
    }
    handleLine(buffer)
  } catch (error) {
    if (!signal?.aborted) throw error
  } finally {
    signal?.removeEventListener('abort', onAbort)
  }

  return full
}
