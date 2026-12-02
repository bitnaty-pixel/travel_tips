import { Link } from '@tanstack/react-router'
import { Compass, Settings } from 'lucide-react'
import { LANGS } from '../../travel/i18n'
import { useTravel } from '../../travel/TravelContext'

export function AppHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t, lang, setLang } = useTravel()

  return (
    <header className="sticky top-0 z-40 border-b bg-forest-deep/90 backdrop-blur-md border-white/10">
      <div className="flex items-center justify-between gap-2 h-16 px-4 mx-auto max-w-7xl sm:px-8">
        <Link to="/" className="flex items-center min-w-0 gap-2 sm:gap-3 group">
          <span className="flex items-center justify-center rounded-full shrink-0 w-9 h-9 bg-cream text-forest">
            <Compass className="w-5 h-5 transition-transform duration-500 group-hover:rotate-45" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif font-semibold tracking-wide whitespace-nowrap text-base sm:text-xl text-cream">
              TravelMate AI
            </span>
            <span className="hidden sm:block text-[10px] tracking-[0.25em] uppercase text-gold">
              {t.brandTagline}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5 shrink-0 sm:gap-3">
          <nav aria-label="Main" className="items-center hidden gap-1 md:flex">
            {[
              { to: '/' as const, label: t.navTools },
              { to: '/plan' as const, label: t.navPlan },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: true }}
                className="px-3 py-1.5 text-sm rounded-full transition text-cream/70 hover:text-cream"
                activeProps={{ className: '!text-cream bg-white/10' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            to="/plan"
            className="md:hidden px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap rounded-full bg-gold/90 text-forest-deep"
          >
            {t.navPlan}
          </Link>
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
                className={`px-2.5 sm:px-3 py-1 text-xs font-semibold tracking-wider rounded-full transition ${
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
