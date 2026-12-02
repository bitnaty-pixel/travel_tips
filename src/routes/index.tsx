import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowRight, Plane } from 'lucide-react'
import { SettingsDialog } from '../components'
import { AppHeader } from '../components/travel/AppHeader'
import { TripProfileForm } from '../components/travel/TripProfileForm'
import {
  DestinationFinder,
  LocalTips,
  PackingList,
  SECTIONS,
  SectionHeading,
  SectionNav,
  TravelPlanner,
  type SectionId,
} from '../components/travel/Sections'
import { BudgetCalculator } from '../components/travel/BudgetCalculator'
import { TravelChat } from '../components/travel/TravelChat'
import { useTravel } from '../travel/TravelContext'

const SECTION_COMPONENTS: Record<SectionId, () => React.ReactNode> = {
  finder: DestinationFinder,
  planner: TravelPlanner,
  budget: BudgetCalculator,
  tips: LocalTips,
  packing: PackingList,
  chat: TravelChat,
}

function isSectionId(value: string): value is SectionId {
  return SECTIONS.some((s) => s.id === value)
}

function Home() {
  const { t } = useTravel()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [active, setActive] = useState<SectionId>('finder')

  // Deep-link to a section via #hash (e.g. /#packing)
  useEffect(() => {
    const fromHash = window.location.hash.slice(1)
    if (isSectionId(fromHash)) setActive(fromHash)
  }, [])

  const changeSection = (id: SectionId) => {
    setActive(id)
    history.replaceState(null, '', `#${id}`)
    document.getElementById('sections')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen bg-cream">
      <AppHeader onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Hero */}
      <section className="relative overflow-hidden hero-bg">
        <div className="absolute inset-0 hero-pattern" aria-hidden />
        <div className="relative px-5 pt-16 mx-auto max-w-7xl sm:px-8 pb-36 sm:pt-20">
          <p className="flex items-center gap-2 text-xs font-medium tracking-[0.3em] uppercase text-gold fade-up">
            <Plane className="w-3.5 h-3.5" />
            {t.heroEyebrow}
          </p>
          <h1 className="max-w-3xl mt-5 font-serif text-5xl font-medium leading-[1.05] sm:text-7xl text-cream fade-up">
            {t.heroTitle}
          </h1>
          <p className="max-w-2xl mt-6 text-base leading-relaxed sm:text-lg text-cream/75 fade-up">
            {t.heroSubtitle}
          </p>
          <Link
            to="/plan"
            className="inline-flex items-center gap-2 px-6 py-3 mt-8 text-sm font-semibold transition rounded-full bg-cream text-forest hover:bg-white fade-up"
          >
            {t.heroCta}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Trip profile overlaps the hero */}
      <div className="relative px-5 mx-auto -mt-24 max-w-7xl sm:px-8">
        <TripProfileForm />
      </div>

      {/* Sections */}
      <main id="sections" className="px-5 pb-20 mx-auto mt-12 max-w-7xl sm:px-8 scroll-mt-16">
        <div className="sticky z-30 py-3 -mx-5 px-5 sm:-mx-8 sm:px-8 top-16 bg-cream/90 backdrop-blur-md">
          <SectionNav active={active} onChange={changeSection} />
        </div>

        {SECTIONS.map(({ id }) => {
          const Component = SECTION_COMPONENTS[id]
          // Keep every section mounted so results survive switching tabs.
          return (
            <section key={id} hidden={id !== active} aria-labelledby={`section-${id}`} className="pt-8">
              <div id={`section-${id}`}>
                <SectionHeading id={id} />
              </div>
              <Component />
            </section>
          )
        })}
      </main>

      <footer className="border-t border-sand bg-cream-deep">
        <div className="flex flex-col items-center justify-between gap-3 px-5 py-8 mx-auto text-center max-w-7xl sm:px-8 sm:flex-row sm:text-left">
          <p className="font-serif text-lg text-forest">TravelMate AI · {t.brandTagline}</p>
          <p className="max-w-md text-xs text-muted">{t.footer}</p>
        </div>
      </footer>

      <SettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
