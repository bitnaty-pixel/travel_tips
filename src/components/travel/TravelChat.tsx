import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PlusCircle } from 'lucide-react'
import { ChatInput, ChatMessage, LoadingIndicator, Sidebar, WelcomeScreen } from '..'
import { actions, store, useAppState, useConversations } from '../../store'
import { streamAIResponse, type Message } from '../../utils'
import { useTravel } from '../../travel/TravelContext'
import { chatInstructions } from '../../travel/prompts'
import { dictionaries } from '../../travel/i18n'

const CHAT_ERROR_TEXTS = new Set(Object.values(dictionaries).map((d) => d.chatError))

export function TravelChat() {
  const { t, lang, trip } = useTravel()
  const {
    conversations,
    currentConversationId,
    currentConversation,
    setCurrentConversationId,
    createNewConversation,
    updateConversationTitle,
    deleteConversation,
    addMessage,
  } = useConversations()

  const { isLoading, setLoading, getActivePrompt } = useAppState()

  const messages = useMemo(() => currentConversation?.messages || [], [currentConversation])

  const [input, setInput] = useState('')
  const [editingChatId, setEditingChatId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const [pendingMessage, setPendingMessage] = useState<Message | null>(null)
  const [error, setError] = useState<string | null>(null)

  const scrollToBottom = useCallback((smooth: boolean = false) => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      })
    }
  }, [])

  useEffect(() => {
    scrollToBottom(false)
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (pendingMessage && isLoading) scrollToBottom(true)
  }, [pendingMessage, isLoading, scrollToBottom])

  const createTitleFromInput = useCallback((text: string) => {
    const words = text.trim().split(/\s+/)
    return words.slice(0, 4).join(' ') + (words.length > 4 ? '…' : '')
  }, [])

  const processAIResponse = useCallback(
    async (conversationId: string, userMessage: Message) => {
      try {
        // Trip context + any custom system prompt the user activated in Settings
        const activePrompt = getActivePrompt(store.state)
        const instructions = [chatInstructions(trip), activePrompt?.content]
          .filter(Boolean)
          .join('\n\n')

        let newMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: '',
        }
        const pendingTextQueue: string[] = []
        let isRendering = false

        // Smooth character-by-character rendering with adaptive speed
        const renderTextSmoothly = async () => {
          if (isRendering) return
          isRendering = true
          while (pendingTextQueue.length > 0) {
            const chunk = pendingTextQueue.shift()!
            const isCodeBlock =
              newMessage.content.includes('```') && newMessage.content.split('```').length % 2 === 0
            const charsPerFrame = isCodeBlock ? 5 : 2
            const delay = isCodeBlock ? 2 : 5
            for (let i = 0; i < chunk.length; i += charsPerFrame) {
              newMessage = { ...newMessage, content: newMessage.content + chunk.slice(i, i + charsPerFrame) }
              setPendingMessage({ ...newMessage })
              await new Promise((resolve) => setTimeout(resolve, delay))
            }
          }
          isRendering = false
        }

        await streamAIResponse({
          // Don't send earlier error notices back to the model
          messages: [...messages, userMessage].filter((m) => !CHAT_ERROR_TEXTS.has(m.content)),
          instructions,
          language: lang,
          onText: (text) => {
            pendingTextQueue.push(text)
            renderTextSmoothly()
          },
        })

        // Wait for any remaining text to finish rendering
        while (pendingTextQueue.length > 0 || isRendering) {
          await new Promise((resolve) => setTimeout(resolve, 50))
        }

        setPendingMessage(null)
        if (newMessage.content.trim()) {
          await addMessage(conversationId, newMessage)
        }
      } catch (err) {
        console.error('Error in AI response:', err)
        setPendingMessage(null)
        await addMessage(conversationId, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: t.chatError,
        })
      }
    },
    [messages, getActivePrompt, addMessage, trip, lang, t],
  )

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return
      setInput('')
      setLoading(true)
      setError(null)

      const conversationTitle = createTitleFromInput(text)
      try {
        const userMessage: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: text.trim(),
        }

        let conversationId = currentConversationId

        if (!conversationId) {
          const convexId = await createNewConversation(conversationTitle)
          if (convexId) {
            conversationId = convexId
            await addMessage(conversationId, userMessage)
          } else {
            // Fallback to local state if Convex creation failed
            const tempId = Date.now().toString()
            actions.addConversation({ id: tempId, title: conversationTitle, messages: [] })
            conversationId = tempId
            actions.addMessage(conversationId, userMessage)
          }
        } else {
          await addMessage(conversationId, userMessage)
        }

        await processAIResponse(conversationId, userMessage)
      } catch (err) {
        console.error('Error:', err)
        setError(err instanceof Error ? err.message : 'An unknown error occurred.')
      } finally {
        setLoading(false)
      }
    },
    [isLoading, setLoading, createTitleFromInput, currentConversationId, createNewConversation, addMessage, processAIResponse],
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      await sendMessage(input)
    },
    [input, sendMessage],
  )

  const handleNewChat = useCallback(() => {
    createNewConversation()
  }, [createNewConversation])

  const handleUpdateChatTitle = useCallback(
    async (id: string, title: string) => {
      await updateConversationTitle(id, title)
      setEditingChatId(null)
      setEditingTitle('')
    },
    [updateConversationTitle],
  )

  return (
    <div className="card overflow-hidden flex h-[72vh] min-h-[520px]">
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        handleNewChat={handleNewChat}
        setCurrentConversationId={setCurrentConversationId}
        handleDeleteChat={deleteConversation}
        editingChatId={editingChatId}
        setEditingChatId={setEditingChatId}
        editingTitle={editingTitle}
        setEditingTitle={setEditingTitle}
        handleUpdateChatTitle={handleUpdateChatTitle}
      />

      <div className="flex flex-col flex-1 min-w-0 bg-gradient-to-b from-white to-cream/60">
        {/* Mobile: new chat button (sidebar is hidden on small screens) */}
        <div className="flex items-center justify-between px-4 py-3 border-b md:hidden border-sand/70">
          <span className="text-sm font-medium truncate text-forest">
            {currentConversation?.title || t.sections.chat}
          </span>
          <button type="button" onClick={handleNewChat} className="btn-ghost !py-1.5 !text-xs">
            <PlusCircle className="w-3.5 h-3.5" />
            {t.newChat}
          </button>
        </div>

        {error && <p className="px-6 pt-4 text-sm font-medium text-red-800">{error}</p>}

        {currentConversationId ? (
          <>
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto messages-container">
              <div className="w-full max-w-3xl px-4 py-6 mx-auto space-y-2">
                {[...messages, pendingMessage]
                  .filter((m): m is Message => m !== null)
                  .map((m) => (
                    <ChatMessage
                      key={m.id}
                      message={m}
                      isStreaming={m === pendingMessage && isLoading}
                    />
                  ))}
                {isLoading && !pendingMessage && <LoadingIndicator label={t.thinking} />}
              </div>
            </div>
            <ChatInput
              input={input}
              setInput={setInput}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
              placeholder={t.chatPlaceholder}
            />
          </>
        ) : (
          <WelcomeScreen
            input={input}
            setInput={setInput}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
            title={t.chatWelcomeTitle}
            text={t.chatWelcomeText}
            placeholder={t.chatPlaceholder}
            suggestions={t.suggestions}
            onSuggestion={sendMessage}
          />
        )}
      </div>
    </div>
  )
}
