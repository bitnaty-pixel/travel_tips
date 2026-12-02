import { Compass } from 'lucide-react'
import { Markdown } from './Markdown'
import type { Message } from '../utils/ai'

interface ChatMessageProps {
  message: Message
  isStreaming?: boolean
}

export const ChatMessage = ({ message, isStreaming = false }: ChatMessageProps) =>
  message.role === 'assistant' ? (
    <div className="flex items-start gap-3 py-3 streaming-message">
      <div className="flex items-center justify-center w-8 h-8 rounded-full shrink-0 bg-forest text-gold">
        <Compass className="w-4 h-4" />
      </div>
      <div
        className={`flex-1 min-w-0 px-5 py-4 bg-white border rounded-2xl rounded-tl-md border-sand/80 shadow-soft ${
          isStreaming ? 'streaming-cursor' : ''
        }`}
      >
        <Markdown>{message.content}</Markdown>
      </div>
    </div>
  ) : (
    <div className="flex justify-end py-3 streaming-message">
      <div className="max-w-[85%] px-5 py-3 text-sm leading-relaxed whitespace-pre-wrap rounded-2xl rounded-tr-md bg-forest text-cream">
        {message.content}
      </div>
    </div>
  )
