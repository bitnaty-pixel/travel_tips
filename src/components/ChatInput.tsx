import { Send } from 'lucide-react'

interface ChatInputProps {
  input: string
  setInput: (value: string) => void
  handleSubmit: (e: React.FormEvent) => Promise<void>
  isLoading: boolean
  placeholder?: string
}

export const ChatInput = ({ input, setInput, handleSubmit, isLoading, placeholder }: ChatInputProps) => (
  <div className="border-t border-sand/70 bg-white/80 backdrop-blur-sm">
    <div className="w-full max-w-3xl px-4 py-3 mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="relative">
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
            className="field !rounded-2xl !py-3 !pl-4 !pr-14 resize-none overflow-hidden"
            rows={1}
            style={{ minHeight: '48px', maxHeight: '200px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement
              target.style.height = 'auto'
              target.style.height = Math.min(target.scrollHeight, 200) + 'px'
            }}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim() || isLoading}
            className="absolute flex items-center justify-center w-9 h-9 transition -translate-y-1/2 rounded-full right-2 top-1/2 bg-forest text-cream hover:bg-forest-deep disabled:bg-sand disabled:text-muted"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  </div>
)
