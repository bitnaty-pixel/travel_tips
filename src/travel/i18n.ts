export type Lang = 'en' | 'cs'

export const LANGS: Array<{ code: Lang; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'cs', label: 'CS' },
]

const en = {
  brandTagline: 'AI Travel Concierge',
  navPlan: 'Plan a trip',
  navTools: 'Travel tools',
  heroCta: 'Plan my trip with AI',
  heroEyebrow: 'Plan beautifully. Travel wisely.',
  heroTitle: 'Your personal travel concierge',
  heroSubtitle:
    'Discover destinations, craft itineraries, plan your budget and pack with confidence — all tailored to the way you love to travel.',
  settings: 'Settings',

  // Trip profile
  tripTitle: 'Your trip',
  tripSubtitle: 'Tell us about your journey once — every tool below uses it.',
  departure: 'Departure country',
  departurePh: 'e.g. Czech Republic',
  destination: 'Destination',
  destinationPh: 'e.g. Lisbon, Portugal (optional for Finder)',
  startDate: 'From',
  endDate: 'To',
  budget: 'Total budget',
  budgetPh: 'e.g. 2500',
  currency: 'Currency',
  travelers: 'Travelers',
  style: 'Travel style',
  nights: (n: number) => (n === 1 ? '1 night' : `${n} nights`),
  savedLocally: 'Saved on this device',

  styles: {
    luxury: 'Luxury',
    adventure: 'Adventure',
    beach: 'Beach',
    culture: 'Culture',
    budget: 'Budget',
  },

  // Sections
  sections: {
    finder: 'Destination Finder',
    planner: 'AI Travel Planner',
    budget: 'Budget Calculator',
    tips: 'Local Travel Tips',
    packing: 'Packing List',
    chat: 'AI Travel Chat',
  },
  sectionDescriptions: {
    finder: 'Personalised destination ideas matched to your style, budget and season.',
    planner: 'A thoughtful day-by-day itinerary, from first coffee to last sunset.',
    budget: 'An instant cost breakdown for your trip — refined by AI on request.',
    tips: 'Etiquette, transport, safety, money and phrases from a local’s point of view.',
    packing: 'A smart checklist based on your destination, season and travel style.',
    chat: 'Ask anything — your concierge already knows your trip details.',
  },

  // Generic tool UI
  generate: 'Generate',
  regenerate: 'Regenerate',
  stop: 'Stop',
  generating: 'Crafting your recommendations…',
  copy: 'Copy',
  copied: 'Copied',
  needDestination: 'Add a destination in “Your trip” above to use this tool.',
  extraNotes: 'Anything else? (optional)',
  errorPrefix: 'Something went wrong:',
  emptyState: 'Your personalised results will appear here.',

  // Finder
  interestsPh: 'e.g. great food, quiet beaches, no long flights, family friendly…',
  findDestinations: 'Find destinations',

  // Planner
  pacePh: 'e.g. relaxed pace, love museums, vegetarian, travelling with kids…',
  planTrip: 'Create itinerary',

  // Tips
  tipsPh: 'e.g. first time in Asia, interested in street food…',
  getTips: 'Get local tips',

  // Packing
  packingPh: 'e.g. hiking boots needed, business dinner, carry-on only…',
  generatePacking: 'Generate packing list',
  packed: (a: number, b: number) => `${a} of ${b} packed`,
  resetChecks: 'Uncheck all',

  // Budget
  priceLevel: 'Destination price level',
  priceLevels: { low: 'Affordable', moderate: 'Moderate', high: 'Expensive' },
  flightsPerPerson: 'Flights / transport there & back (per person)',
  days: 'Days',
  estimateTitle: 'Estimated trip cost',
  perPerson: 'per person',
  perDay: 'per day',
  categories: {
    accommodation: 'Accommodation',
    food: 'Food & drinks',
    localTransport: 'Local transport',
    activities: 'Activities & sights',
    flights: 'Flights',
    buffer: 'Insurance & buffer (10%)',
  },
  withinBudget: (x: string) => `Within budget — ${x} to spare`,
  overBudget: (x: string) => `Over budget by ${x}`,
  noBudget: 'Add a total budget above to compare.',
  budgetDisclaimer:
    'Estimates use typical daily costs for your travel style and price level. Exchange rates are approximate.',
  aiBudgetReview: 'Ask AI for a destination-specific estimate',
  aiEstimate: 'Estimate with AI',

  // Chat
  newChat: 'New chat',
  conversations: 'Conversations',
  chatWelcomeTitle: 'Where shall we go?',
  chatWelcomeText:
    'Ask about visas, hidden gems, the best season, food to try or anything else. I already know your trip details.',
  chatPlaceholder: 'Ask your travel concierge…',
  thinking: 'Thinking',
  suggestions: [
    'What is the best time of year to visit my destination?',
    'Suggest three hidden gems most tourists miss.',
    'Do I need a visa or any vaccinations?',
    'What local dishes should I try?',
  ],
  chatError:
    'Sorry, I encountered an error generating a response. Please check that ANTHROPIC_API_KEY is set in your environment variables.',

  // Settings dialog
  systemPrompts: 'Custom concierge instructions',
  addPrompt: 'Add instructions',
  promptName: 'Name, e.g. “Vegetarian traveller”',
  promptContent: 'e.g. I am vegetarian and prefer slow travel by train…',
  cancel: 'Cancel',
  savePrompt: 'Save',
  close: 'Close',
  promptsHelp:
    'Add personal preferences that the AI Travel Chat should always keep in mind. Only one can be active at a time.',

  footer: 'Recommendations are AI-generated — always confirm visas, prices and opening hours before you travel.',
}

export type Dict = typeof en

const cs: Dict = {
  brandTagline: 'AI cestovní concierge',
  navPlan: 'Naplánovat cestu',
  navTools: 'Cestovní nástroje',
  heroCta: 'Naplánovat cestu s AI',
  heroEyebrow: 'Plánujte s lehkostí. Cestujte s rozumem.',
  heroTitle: 'Váš osobní cestovní concierge',
  heroSubtitle:
    'Objevujte destinace, sestavte itinerář, naplánujte rozpočet a balte s jistotou — vše na míru tomu, jak rádi cestujete.',
  settings: 'Nastavení',

  tripTitle: 'Vaše cesta',
  tripSubtitle: 'Vyplňte údaje jednou — využijí je všechny nástroje níže.',
  departure: 'Země odletu',
  departurePh: 'např. Česká republika',
  destination: 'Destinace',
  destinationPh: 'např. Lisabon, Portugalsko (pro Hledač nepovinné)',
  startDate: 'Od',
  endDate: 'Do',
  budget: 'Celkový rozpočet',
  budgetPh: 'např. 60000',
  currency: 'Měna',
  travelers: 'Počet cestujících',
  style: 'Styl cestování',
  nights: (n: number) => {
    if (n === 1) return '1 noc'
    if (n >= 2 && n <= 4) return `${n} noci`
    return `${n} nocí`
  },
  savedLocally: 'Uloženo v tomto zařízení',

  styles: {
    luxury: 'Luxus',
    adventure: 'Dobrodružství',
    beach: 'Pláž',
    culture: 'Kultura',
    budget: 'Nízký rozpočet',
  },

  sections: {
    finder: 'Hledač destinací',
    planner: 'AI plánovač cesty',
    budget: 'Kalkulačka rozpočtu',
    tips: 'Místní tipy',
    packing: 'Seznam na balení',
    chat: 'AI cestovní chat',
  },
  sectionDescriptions: {
    finder: 'Osobní tipy na destinace podle vašeho stylu, rozpočtu a ročního období.',
    planner: 'Promyšlený itinerář den po dni — od ranní kávy po poslední západ slunce.',
    budget: 'Okamžitý rozpis nákladů na cestu — na přání upřesněný pomocí AI.',
    tips: 'Etiketa, doprava, bezpečnost, peníze a fráze z pohledu místních.',
    packing: 'Chytrý seznam podle destinace, ročního období a stylu cestování.',
    chat: 'Ptejte se na cokoli — váš concierge už zná detaily vaší cesty.',
  },

  generate: 'Vytvořit',
  regenerate: 'Vytvořit znovu',
  stop: 'Zastavit',
  generating: 'Připravuji doporučení na míru…',
  copy: 'Kopírovat',
  copied: 'Zkopírováno',
  needDestination: 'Pro tento nástroj zadejte destinaci v sekci „Vaše cesta“ výše.',
  extraNotes: 'Něco dalšího? (nepovinné)',
  errorPrefix: 'Něco se pokazilo:',
  emptyState: 'Zde se zobrazí vaše doporučení na míru.',

  interestsPh: 'např. skvělé jídlo, klidné pláže, žádné dlouhé lety, vhodné pro rodiny…',
  findDestinations: 'Najít destinace',

  pacePh: 'např. pohodové tempo, rád/a chodím do muzeí, vegetarián, cestujeme s dětmi…',
  planTrip: 'Vytvořit itinerář',

  tipsPh: 'např. poprvé v Asii, zajímá mě pouliční jídlo…',
  getTips: 'Získat místní tipy',

  packingPh: 'např. potřebuji turistické boty, pracovní večeře, jen příruční zavazadlo…',
  generatePacking: 'Vytvořit seznam',
  packed: (a: number, b: number) => `Zabaleno ${a} z ${b}`,
  resetChecks: 'Odškrtnout vše',

  priceLevel: 'Cenová úroveň destinace',
  priceLevels: { low: 'Levná', moderate: 'Střední', high: 'Drahá' },
  flightsPerPerson: 'Letenky / doprava tam a zpět (na osobu)',
  days: 'Dní',
  estimateTitle: 'Odhadované náklady cesty',
  perPerson: 'na osobu',
  perDay: 'na den',
  categories: {
    accommodation: 'Ubytování',
    food: 'Jídlo a pití',
    localTransport: 'Místní doprava',
    activities: 'Aktivity a památky',
    flights: 'Letenky',
    buffer: 'Pojištění a rezerva (10 %)',
  },
  withinBudget: (x: string) => `V rámci rozpočtu — zbývá ${x}`,
  overBudget: (x: string) => `Rozpočet překročen o ${x}`,
  noBudget: 'Pro porovnání zadejte výše celkový rozpočet.',
  budgetDisclaimer:
    'Odhady vycházejí z typických denních nákladů pro váš styl a cenovou úroveň. Směnné kurzy jsou orientační.',
  aiBudgetReview: 'Požádat AI o odhad pro konkrétní destinaci',
  aiEstimate: 'Odhadnout pomocí AI',

  newChat: 'Nový chat',
  conversations: 'Konverzace',
  chatWelcomeTitle: 'Kam se vydáme?',
  chatWelcomeText:
    'Zeptejte se na víza, skrytá místa, nejlepší sezónu, jídla, která ochutnat, nebo cokoli jiného. Detaily vaší cesty už znám.',
  chatPlaceholder: 'Zeptejte se svého cestovního concierge…',
  thinking: 'Přemýšlím',
  suggestions: [
    'Kdy je nejlepší roční období pro návštěvu mé destinace?',
    'Doporuč tři skrytá místa, která většina turistů mine.',
    'Potřebuji vízum nebo nějaké očkování?',
    'Jaká místní jídla bych měl/a ochutnat?',
  ],
  chatError:
    'Omlouvám se, při generování odpovědi došlo k chybě. Zkontrolujte, že je v proměnných prostředí nastaven ANTHROPIC_API_KEY.',

  systemPrompts: 'Vlastní instrukce pro concierge',
  addPrompt: 'Přidat instrukce',
  promptName: 'Název, např. „Vegetariánský cestovatel“',
  promptContent: 'např. Jsem vegetarián a raději cestuji pomalu vlakem…',
  cancel: 'Zrušit',
  savePrompt: 'Uložit',
  close: 'Zavřít',
  promptsHelp:
    'Přidejte osobní preference, které má AI cestovní chat vždy zohlednit. Aktivní může být vždy jen jedna.',

  footer: 'Doporučení generuje AI — víza, ceny a otevírací doby si před cestou vždy ověřte.',
}

export const dictionaries: Record<Lang, Dict> = { en, cs }
