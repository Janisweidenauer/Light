import { colors, subjects } from './icons.js'
import { intervals, calendarDay, capacity, prepareDeck } from './leitner.js'
import { topics, decks, originals, deckForCard, templates, unchanged } from './examples.js'
import { migrate } from './migration.js'

export const storageKey = 'light.decks.v2'
export const previousKey = 'light.decks.v1'
export const maxName = 60
export const maxSide = 5000

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    calendarDay(new Date(value + 'T12:00:00')) === value
}
function validText(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
}
function check(condition) {
  if (!condition) throw new Error('Ungültige Light-Sicherung')
}
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(id)

export function starterData() {
  return { version: 2, topics: [...topics], decks: decks.map(d => prepareDeck(d)), removed: [] }
}

function meta({ id, name, color, icon, example }) {
  return { id, name, color, icon, example: example === true }
}

// Studying a deck should not freeze its title or appearance. Store only
// the properties actually changed by the user, independently of progress.
function savedMeta(item) {
  const base = templates.get(item.id)
  const fields = meta(item)
  if (base) {
    for (const key of ['name', 'color', 'icon']) {
      if (fields[key] === base[key]) delete fields[key]
    }
  }
  return fields
}

// Sparse snapshots contain progress, user content and explicit deletions.
// Absence from the stored progress is never interpreted as a deletion.
export function serialize(data) {
  const present = new Set([...data.topics, ...data.decks].map(t => t.id))
  const removed = new Set(data.removed)
  for (const id of templates.keys()) if (!present.has(id)) removed.add(id)
  const saved = data.decks.map(deck => {
    const original = templates.get(deck.id)
    if (original) {
      const current = new Set(deck.cards.map(c => c.id))
      for (const card of original.cards) if (!current.has(card.id)) removed.add(card.id)
    }
    const cards = []
    for (const card of deck.cards) {
      const { id, box, due, front, back } = card
      if (!unchanged(card)) cards.push({ id, front, back, box, due })
      else if (due !== null) cards.push({ id, box, due })
    }
    return { ...savedMeta(deck), topicId: deck.topicId, intake: deck.intake, cards }
  })
  return JSON.stringify({ version: 2, topics: data.topics.map(savedMeta), decks: saved, removed: [...removed] })
}

export function parseData(raw) {
  const data = JSON.parse(raw)
  check(data && [1, 2].includes(data.version) && Array.isArray(data.decks))
  const old = data.version === 1
  const ids = new Set()
  const checkId = id => {
    check(validId(id) && !ids.has(id))
    ids.add(id)
  }
  function parseMeta(entry, topic) {
    checkId(entry.id)
    const template = templates.get(entry.id)
    if (!old) check(!originals.has(entry.id) && (!template || Boolean(template.cards) !== topic))
    if (!old && template) entry = { ...meta(template), ...entry }
    check(validText(entry.name, maxName) && typeof entry.color === 'string' && Object.hasOwn(colors, entry.color)
      && typeof entry.icon === 'string' && Object.hasOwn(subjects, entry.icon))
    return meta(entry)
  }
  function parseCard({ id, front, back, box, due }, owner) {
    checkId(id)
    const original = originals.get(id)
    check(old || (!templates.has(id) && (!original || deckForCard.get(id) === owner)))
    if (!old && original && front === undefined && back === undefined) {
      front = original.front
      back = original.back
    }
    check(validText(front, maxSide) && validText(back, maxSide))
    check(Number.isInteger(box) && box >= (old ? 1 : 0) && box <= intervals.length)
    check(due === null ? box <= 1 : validDate(due))
    return { id, front, back, box, due }
  }
  if (old) {
    const oldDecks = data.decks.map(d => ({
      ...parseMeta(d, false), spanishVersion: d.spanishVersion === 1,
      cards: d.cards.map(c => parseCard(c, d.id)),
    }))
    // Validate the new representation too, including ID collisions after conversion.
    return parseData(serialize(migrate(oldDecks)))
  }
  check(Array.isArray(data.removed) && Array.isArray(data.topics))
  data.removed.forEach(checkId)
  const removed = new Set(data.removed)
  const rows = data.topics.map(t => parseMeta(t, true))
  for (const t of topics) if (!ids.has(t.id)) {
    checkId(t.id)
    rows.push(t)
  }
  const parents = new Set(rows.map(t => t.id))
  const result = []
  function hydrate(info, topicId, cards, intake) {
    check(parents.has(topicId))
    if (intake !== undefined) {
      check(validDate(intake.day) && Number.isInteger(intake.count) && intake.count >= 0 && intake.count <= capacity)
      intake = { day: intake.day, count: intake.count }
    }
    const updates = new Map(cards.map(c => [c.id, parseCard(c, info.id)]))
    const custom = [...updates.values()].filter(c => !originals.has(c.id))
    const base = (templates.get(info.id)?.cards ?? []).filter(c => !removed.has(c.id))
    const combined = [...custom, ...base.map(c => updates.get(c.id) ?? c)]
    result.push(prepareDeck({ ...info, topicId, cards: combined, ...(intake && { intake }) }))
  }
  for (const d of data.decks) hydrate(parseMeta(d, false), d.topicId, d.cards, d.intake)
  for (const d of decks) {
    if (!ids.has(d.id) && parents.has(d.topicId)) hydrate(meta(d), d.topicId, [])
  }
  return { version: 2, topics: rows, decks: result, removed: data.removed }
}
