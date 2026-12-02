import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Compass, Lightbulb, Luggage, Map, MessagesSquare, RotateCcw, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTravel } from '../../travel/TravelContext'
import { ToolShell } from './ToolShell'

export type SectionId = 'finder' | 'planner' | 'budget' | 'tips' | 'packing' | 'chat'

export const SECTIONS: Array<{ id: SectionId; icon: LucideIcon }> = [
  { id: 'finder', icon: Compass },
  { id: 'planner', icon: Map },
  { id: 'budget', icon: Wallet },
  { id: 'tips', icon: Lightbulb },
  { id: 'packing', icon: Luggage },
  { id: 'chat', icon: MessagesSquare },
]

export function SectionNav({
  active,
  onChange,
}: {
  active: SectionId
  onChange: (id: SectionId) => void
}) {
  const { t } = useTravel()
  const navRef = useRef<HTMLElement>(null)

  // Keep the active pill visible in the horizontally scrolling nav (mobile).
  useEffect(() => {
    const nav = navRef.current
    const pill = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (nav && pill) {
      nav.scrollTo({ left: pill.offsetLeft - nav.clientWidth / 2 + pill.clientWidth / 2, behavior: 'smooth' })
    }
  }, [active])

  return (
    <nav ref={navRef} aria-label="Sections" className="relative flex gap-2 pb-1 overflow-x-auto no-scrollbar">
      {SECTIONS.map(({ id, icon: Icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-full whitespace-nowrap border transition ${
              isActive
                ? 'bg-forest text-cream border-forest shadow-soft'
                : 'bg-white/70 text-forest border-sand hover:bg-white hover:border-sand-deep'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-gold' : 'text-moss'}`} />
            {t.sections[id]}
          </button>
        )
      })}
    </nav>
  )
}

export function SectionHeading({ id }: { id: SectionId }) {
  const { t } = useTravel()
  const Icon = SECTIONS.find((s) => s.id === id)!.icon
  return (
    <div className="flex items-end gap-4 mb-6">
      <span className="flex items-center justify-center w-12 h-12 border rounded-2xl bg-white border-sand text-forest shadow-soft">
        <Icon className="w-5 h-5" />
      </span>
      <div>
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl text-forest">{t.sections[id]}</h2>
        <p className="mt-1 text-sm text-muted">{t.sectionDescriptions[id]}</p>
      </div>
    </div>
  )
}

export function DestinationFinder() {
  const { t } = useTravel()
  return (
    <ToolShell tool="finder" notesPlaceholder={t.interestsPh} actionLabel={t.findDestinations} />
  )
}

export function TravelPlanner() {
  const { t } = useTravel()
  return (
    <ToolShell tool="planner" notesPlaceholder={t.pacePh} actionLabel={t.planTrip} requiresDestination />
  )
}

export function LocalTips() {
  const { t } = useTravel()
  return <ToolShell tool="tips" notesPlaceholder={t.tipsPh} actionLabel={t.getTips} requiresDestination />
}

/* ---------------- Packing list ---------------- */

interface PackingCategory {
  name: string
  items: string[]
}

/** Parses "## Category" headings and "- item" bullets; tolerant of partial (streaming) output. */
export function parsePackingList(md: string): PackingCategory[] {
  const categories: PackingCategory[] = []
  for (const raw of md.split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^#{1,4}\s+(.+)$/)
    const item = line.match(/^(?:[-*•]|\d+\.)\s+(?:\[[ xX]\]\s*)?(.+)$/)
    if (heading) {
      categories.push({ name: heading[1].replace(/\*\*/g, '').trim(), items: [] })
    } else if (item) {
      if (categories.length === 0) categories.push({ name: '', items: [] })
      categories[categories.length - 1].items.push(item[1].replace(/\*\*/g, '').trim())
    }
  }
  return categories.filter((c) => c.items.length > 0)
}

function PackingChecklist({ output, isStreaming }: { output: string; isStreaming: boolean }) {
  const { t } = useTravel()
  const categories = useMemo(() => parsePackingList(output), [output])
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  // A fresh list starts unchecked.
  useEffect(() => {
    if (isStreaming) setChecked({})
  }, [isStreaming])

  const total = categories.reduce((n, c) => n + c.items.length, 0)
  const done = Object.values(checked).filter(Boolean).length

  return (
    <div>
      {!isStreaming && total > 0 && (
        <div className="flex flex-wrap items-center gap-4 mb-6 mr-24">
          <div className="flex-1 min-w-[160px]">
            <div className="flex justify-between mb-1.5 text-xs font-medium text-muted">
              <span>{t.packed(done, total)}</span>
              <span>{Math.round((done / total) * 100)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-cream-deep overflow-hidden">
              <div
                className="h-full transition-all duration-500 rounded-full bg-forest"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </div>
          </div>
          <button type="button" className="btn-ghost !py-1.5 !text-xs" onClick={() => setChecked({})}>
            <RotateCcw className="w-3.5 h-3.5" />
            {t.resetChecks}
          </button>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat.name} className="p-5 border rounded-2xl border-sand/80 bg-cream/40">
            {cat.name && (
              <h3 className="mb-3 font-serif text-xl font-semibold text-forest">{cat.name}</h3>
            )}
            <ul className="space-y-1.5">
              {cat.items.map((item, i) => {
                const key = `${cat.name}::${i}::${item}`
                const isChecked = !!checked[key]
                return (
                  <li key={key}>
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={isChecked}
                        onChange={() => setChecked((c) => ({ ...c, [key]: !c[key] }))}
                      />
                      <span
                        className={`mt-0.5 flex items-center justify-center w-[18px] h-[18px] rounded-md border shrink-0 transition peer-focus-visible:ring-4 peer-focus-visible:ring-forest/15 ${
                          isChecked ? 'bg-forest border-forest' : 'bg-white border-sand-deep group-hover:border-forest-soft'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 text-cream" strokeWidth={3} />}
                      </span>
                      <span
                        className={`text-sm leading-relaxed transition ${
                          isChecked ? 'line-through text-muted/70' : 'text-ink'
                        }`}
                      >
                        {item}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      {isStreaming && <span className="inline-block mt-4 streaming-cursor" />}
    </div>
  )
}

export function PackingList() {
  const { t } = useTravel()
  return (
    <ToolShell
      tool="packing"
      notesPlaceholder={t.packingPh}
      actionLabel={t.generatePacking}
      requiresDestination
      renderOutput={(output, isStreaming) => (
        <PackingChecklist output={output} isStreaming={isStreaming} />
      )}
    />
  )
}
