import { Compass, Send } from 'lucide-react'

interface WelcomeScreenProps {
  input: string
  setInput: (value: string) => void
  handleSubmit: (e: React.FormEvent) => Promise<void>
  isLoading: boolean
  title: string
  text: string
  placeholder: string
  suggestions: string[]
  onSuggestion: (text: string) => void
}

export const WelcomeScreen = ({
  input,
  setInput,
  handleSubmit,
  isLoading,
  title,
  text,
  placeholder,
  suggestions,
  onSuggestion,
}: WelcomeScreenProps) => (
  <div className="flex items-center justify-center flex-1 px-4 overflow-y-auto">
    <div className="w-full max-w-2xl py-8 mx-auto text-center fade-up">
      <div className="flex items-center justify-center mx-auto mb-5 rounded-full w-14 h-14 bg-forest text-gold shadow-soft">
        <Compass className="w-6 h-6" />
      </div>
      <h3 className="font-serif text-4xl font-semibold text-forest">{title}</h3>
      <p className="max-w-lg mx-auto mt-3 mb-7 text-sm leading-relaxed text-muted">{text}</p>
      <form onSubmit={handleSubmit}>
        <div className="relative max-w-xl mx-auto">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder={placeholder}
            className="field !rounded-2xl !py-4 !pr-14 resize-none"
            rows={2}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim() || isLoading}
            className="absolute flex items-center justify-center w-9 h-9 transition -translate-y-1/2 rounded-full right-3 top-1/2 bg-forest text-cream hover:bg-forest-deep disabled:bg-sand disabled:text-muted"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
      <div className="flex flex-wrap justify-center max-w-xl gap-2 mx-auto mt-5">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={isLoading}
            onClick={() => onSuggestion(s)}
            className="px-3.5 py-2 text-xs text-left transition border rounded-full border-sand bg-white text-forest hover:border-forest-soft hover:bg-cream disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  </div>
)
