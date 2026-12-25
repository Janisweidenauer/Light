export const intervals = [1, 2, 4, 8, 16]

// Use local calendar days. Adding 24 hours can skip a day at the DST boundary.
export function calendarDay(now = new Date(), offset = 0) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12)
  const pad = n => String(n).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function newCard(front, back) {
  return { id: crypto.randomUUID(), front, back, box: 1, due: null }
}

export function dueCards(cards, day = calendarDay()) {
  return cards.filter(card => card.box > 0 && (card.due === null || card.due <= day))
}

export function review(card, known, now = new Date()) {
  const box = known ? Math.min(card.box + 1, intervals.length) : 1
  return { ...card, box, due: calendarDay(now, intervals[box - 1]) }
}

export function shuffledIds(cards) {
  const ids = cards.map(card => card.id)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids
}

// Zero is the reserve. Up to ten positions in the first compartment are
// shared by new cards and failed reviews. Dates on waiting reviews are kept.
export const capacity = 10
export const roundSize = 10

export function startedToday(deck, day = calendarDay()) {
  return deck.intake?.day === day ? deck.intake.count : 0
}

export function prepareDeck(deck, preferred = null, day = calendarDay()) {
  const waiting = deck.cards.filter(c => c.box <= 1 && c.due !== null)
    .sort((a, b) => a.due.localeCompare(b.due))
  const active = new Set(waiting.slice(0, capacity).map(c => c.id))
  const remaining = capacity - startedToday(deck, day)
  const limit = Math.min(capacity, active.size + remaining)
  function admit(cards) {
    for (const card of cards) {
      if (active.size >= limit) break
      if (card.due === null) active.add(card.id)
    }
  }
  // An explicit choice of verb or tense can replace unstarted cards only.
  if (preferred) admit(preferred)
  admit(deck.cards)
  const cards = deck.cards.map(card => {
    if (card.box > 1) return card
    const box = active.has(card.id) ? 1 : 0
    return card.box === box ? card : { ...card, box }
  })
  return { ...deck, cards }
}

export function round(cards, practice = false, day = calendarDay()) {
  if (practice) return shuffledIds(cards.filter(c => c.box > 0)).slice(0, roundSize)
  const due = dueCards(cards, day)
  const repeats = due.filter(c => c.due !== null)
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box)
  // Keep reviews and first encounters in separate, short rounds. A forgotten
  // review can occupy a slot without pushing a pending question out mid-round.
  return (repeats.length ? repeats : due).slice(0, roundSize).map(c => c.id)
}

export function recordAnswer(deck, card, known, now = new Date()) {
  const day = calendarDay(now)
  const intake = card.due === null ? { day, count: startedToday(deck, day) + 1 } : deck.intake
  const cards = deck.cards.map(c => c.id === card.id ? review(card, known, now) : c)
  return prepareDeck({ ...deck, intake, cards }, null, day)
}
