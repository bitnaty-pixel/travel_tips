import { Compass, Settings } from 'lucide-react'
import { LANGS } from '../../travel/i18n'
import { useTravel } from '../../travel/TravelContext'

export function AppHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t, lang, setLang } = useTravel()

  return (
    <header className="sticky top-0 z-40 border-b bg-forest-deep/90 backdrop-blur-md border-white/10">
      <div className="flex items-center justify-between h-16 px-5 mx-auto max-w-7xl sm:px-8">
        <a href="/" className="flex items-center gap-3 group">
          <span className="flex items-center justify-center rounded-full w-9 h-9 bg-cream text-forest">
            <Compass className="w-5 h-5 transition-transform duration-500 group-hover:rotate-45" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-xl font-semibold tracking-wide text-cream">
              Travel Tips
            </span>
            <span className="block text-[10px] tracking-[0.25em] uppercase text-gold">
              {t.brandTagline}
            </span>
          </span>
        </a>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Language"
            className="flex p-1 border rounded-full border-white/15 bg-white/5"
          >
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                aria-pressed={lang === l.code}
                className={`px-3 py-1 text-xs font-semibold tracking-wider rounded-full transition ${
                  lang === l.code ? 'bg-cream text-forest' : 'text-cream/70 hover:text-cream'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settings}
            title={t.settings}
            className="flex items-center justify-center transition border rounded-full w-9 h-9 border-white/15 text-cream/80 hover:text-cream hover:bg-white/10"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
