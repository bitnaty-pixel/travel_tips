import { useState } from 'react'
import { PlusCircle, Trash2 } from 'lucide-react'
import { useAppState } from '../store/hooks'
import { useTravel } from '../travel/TravelContext'

interface SettingsDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const [promptForm, setPromptForm] = useState({ name: '', content: '' })
  const [isAddingPrompt, setIsAddingPrompt] = useState(false)
  const { prompts, createPrompt, deletePrompt, setPromptActive } = useAppState()
  const { t } = useTravel()

  const handleAddPrompt = () => {
    if (!promptForm.name.trim() || !promptForm.content.trim()) return
    createPrompt(promptForm.name, promptForm.content)
    setPromptForm({ name: '', content: '' })
    setIsAddingPrompt(false)
  }

  const handleClose = () => {
    onClose()
    setIsAddingPrompt(false)
    setPromptForm({ name: '', content: '' })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/50 backdrop-blur-sm" onClick={(e) => {
      if (e.target === e.currentTarget) handleClose()
    }}>
      <div className="bg-cream border border-sand rounded-3xl shadow-lift max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-3xl font-semibold text-forest">{t.settings}</h2>
            <button
              onClick={handleClose}
              aria-label={t.close}
              className="text-muted hover:text-forest focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-6">
            {/* Prompts Management */}
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-4">
                <span className="field-label !mb-0">
                  {t.systemPrompts}
                </span>
                <button
                  onClick={() => setIsAddingPrompt(true)}
                  className="btn-primary !px-4 !py-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  {t.addPrompt}
                </button>
              </div>

              {isAddingPrompt && (
                <div className="p-4 mb-4 space-y-3 bg-white border rounded-2xl border-sand">
                  <input
                    type="text"
                    value={promptForm.name}
                    onChange={(e) => setPromptForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder={t.promptName}
                    className="field"
                  />
                  <textarea
                    value={promptForm.content}
                    onChange={(e) => setPromptForm(prev => ({ ...prev, content: e.target.value }))}
                    placeholder={t.promptContent}
                    className="field h-32 resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsAddingPrompt(false)}
                      className="btn-ghost !py-1.5"
                    >
                      {t.cancel}
                    </button>
                    <button
                      onClick={handleAddPrompt}
                      className="btn-primary !py-1.5"
                    >
                      {t.savePrompt}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {prompts.map((prompt) => (
                  <div key={prompt.id} className="flex items-center justify-between p-4 bg-white border rounded-2xl border-sand">
                    <div className="flex-1 min-w-0 mr-4">
                      <h4 className="text-sm font-medium text-forest truncate">{prompt.name}</h4>
                      <p className="text-xs text-muted truncate">{prompt.content}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={prompt.is_active}
                          onChange={() => setPromptActive(prompt.id, !prompt.is_active)}
                        />
                        <div className="w-11 h-6 bg-sand peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-sand after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-forest"></div>
                      </label>
                      <button
                        onClick={() => deletePrompt(prompt.id)}
                        className="p-1 text-muted hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted">
                {t.promptsHelp}
              </p>
            </div>

          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={handleClose}
              className="btn-ghost"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleClose}
              className="btn-primary"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
} 