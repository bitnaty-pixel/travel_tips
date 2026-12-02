import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, CircleStop, Copy, Info, RotateCcw, Sparkles } from 'lucide-react'
import { Markdown } from '../Markdown'
import { useTravel } from '../../travel/TravelContext'
import { useAITool } from '../../travel/useAITool'
import type { ToolId } from '../../travel/prompts'

interface ToolShellProps {
  tool: ToolId
  notesPlaceholder: string
  actionLabel: string
  requiresDestination?: boolean
  /** Optional custom renderer for the AI output (defaults to Markdown). */
  renderOutput?: (output: string, isStreaming: boolean) => ReactNode
  /** Render the brief and output stacked rather than side-by-side. */
  stacked?: boolean
}

export function ToolShell({
  tool,
  notesPlaceholder,
  actionLabel,
  requiresDestination = false,
  renderOutput,
  stacked = false,
}: ToolShellProps) {
  const { t, trip } = useTravel()
  const { output, status, error, run, stop } = useAITool(tool)
  const [notes, setNotes] = useState('')
  const [copied, setCopied] = useState(false)

  const missingDestination = requiresDestination && !trip.destination.trim()
  const isLoading = status === 'loading'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={`grid gap-6 ${stacked ? '' : 'lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]'}`}>
      {/* Brief */}
      <div className={`card p-6 h-fit ${stacked ? '' : 'lg:sticky lg:top-24'}`}>
        <label className="field-label" htmlFor={`${tool}-notes`}>
          {t.extraNotes}
        </label>
        <textarea
          id={`${tool}-notes`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={notesPlaceholder}
          rows={stacked ? 2 : 4}
          className="field resize-none"
        />

        {missingDestination && (
          <p className="flex items-start gap-2 mt-4 text-sm text-moss">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            {t.needDestination}
          </p>
        )}

        <div className="flex flex-wrap gap-2 mt-5">
          {isLoading ? (
            <button type="button" onClick={stop} className="btn-ghost">
              <CircleStop className="w-4 h-4" />
              {t.stop}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => run(notes)}
              disabled={missingDestination}
              className="btn-primary"
            >
              {status === 'idle' ? <Sparkles className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
              {status === 'idle' ? actionLabel : t.regenerate}
            </button>
          )}
        </div>
      </div>

      {/* Output */}
      <div className="card min-h-[320px] p-6 sm:p-8 relative">
        {output && !isLoading && (
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-5 right-5 btn-ghost !px-3 !py-1.5 !text-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.copied : t.copy}
          </button>
        )}

        {error && (
          <div className="p-4 mb-4 text-sm border rounded-2xl border-red-200 bg-red-50 text-red-800">
            <strong>{t.errorPrefix}</strong> {error}
          </div>
        )}

        {isLoading && !output && (
          <div className="flex flex-col items-center justify-center h-full py-16 text-center">
            <div className="w-10 h-10 border-2 rounded-full border-sand border-t-forest animate-spin" />
            <p className="mt-4 font-serif text-xl italic text-forest">{t.generating}</p>
          </div>
        )}

        {!output && status === 'idle' && (
          <div className="flex flex-col items-center justify-center h-full py-16 text-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-cream">
              <Sparkles className="w-6 h-6 text-gold" />
            </div>
            <p className="max-w-xs mt-4 text-sm text-muted">{t.emptyState}</p>
          </div>
        )}

        {output && (
          <div className={`fade-up ${output && !isLoading ? 'pt-8 sm:pt-4' : ''}`}>
            {renderOutput ? (
              renderOutput(output, isLoading)
            ) : (
              <div className={isLoading ? 'streaming-cursor' : ''}>
                <Markdown>{output}</Markdown>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
