import { useCallback, useEffect, useRef, useState } from 'react'
import { streamAIResponse } from '../utils/stream'
import { buildToolRequest, type ToolId } from './prompts'
import { useTravel } from './TravelContext'

export type ToolStatus = 'idle' | 'loading' | 'done' | 'error'

/** Runs one of the travel tools against the existing AI integration and streams the result. */
export function useAITool(tool: ToolId) {
  const { trip, lang } = useTravel()
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState<ToolStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  const run = useCallback(
    async (notes: string) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      const { instructions, userMessage } = buildToolRequest(tool, trip, notes)
      setOutput('')
      setError(null)
      setStatus('loading')

      try {
        await streamAIResponse({
          messages: [{ id: Date.now().toString(), role: 'user', content: userMessage }],
          instructions,
          language: lang,
          signal: controller.signal,
          onText: (text) => setOutput((prev) => prev + text),
        })
        if (abortRef.current === controller) setStatus('done')
      } catch (e) {
        if (controller.signal.aborted) return
        console.error(`Error running ${tool}:`, e)
        setError(e instanceof Error ? e.message : String(e))
        setStatus('error')
      }
    },
    [tool, trip, lang],
  )

  const stop = useCallback(() => {
    abortRef.current?.abort()
    setStatus((s) => (s === 'loading' ? 'done' : s))
  }, [])

  return { output, status, error, run, stop }
}
