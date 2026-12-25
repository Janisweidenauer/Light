import { sources, packs } from './sources.js'
import { grammarCards, verbCards } from './spanish.js'
import { colors, subjects } from './icons.js'

// The catalogue is read-only. User state refers to these IDs, never to an
// array position, a translated string or a file name.
export const topics = []
export const decks = []
export const originals = new Map()
export const deckForCard = new Map()
export const templates = new Map()
export const legacy = new Set()

const ids = new Set()
function register(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,64}$/.test(id) || ids.has(id)) throw new Error('Doppelte oder ungültige ID ' + id)
  ids.add(id)
}
function item(id, name, color, icon) {
  register(id)
  if (typeof name !== 'string' || !name.trim() || name.length > 60 || !Object.hasOwn(colors, color) || !Object.hasOwn(subjects, icon)) {
    throw new Error('Ungültiger Name, Farbe oder Symbol in ' + id)
  }
  return { id, name, color, icon, example: true }
}
function cardsFor(pack) {
  switch (pack.kind) {
    case 'conjugation': return verbCards
    case 'grammar': return grammarCards
    case 'simple-past': return pack.cards.map(({ id, base, meaning, past, example, translation, note }) => ({
      id, front: base + ' · ' + meaning + '\nSimple Past?',
      back: [past, example, translation, note].filter(Boolean).join('\n'),
    }))
    case 'english-rules': case undefined: return pack.cards
    default: throw new Error('Unbekannter Kartentyp ' + pack.kind)
  }
}
for (const source of sources) {
  const topic = item(source.id, source.name, source.color, source.icon)
  topics.push(topic)
  templates.set(topic.id, topic)
  for (const pack of source.packs) {
    if (!Number.isInteger(pack.version) || pack.version < 1) throw new Error('Fehlende Version in ' + pack.id)
    const deck = { ...item(pack.id, pack.title, pack.color ?? topic.color, pack.icon ?? 'cards'), topicId: topic.id }
    deck.cards = cardsFor(pack).map(({ id, front, back, legacy: old }) => {
      register(id)
      if (![front, back].every(s => typeof s === 'string' && s.trim() && s.length <= 5000)) {
        throw new Error('Fehlender oder zu langer Kartentext in ' + id)
      }
      if (old) legacy.add(id)
      const card = { id, front, back, box: 0, due: null }
      originals.set(id, card)
      deckForCard.set(id, deck.id)
      return card
    })
    decks.push(deck)
    templates.set(deck.id, deck)
  }
}

export function unchanged(card) {
  const original = originals.get(card.id)
  return original && original.front === card.front && original.back === card.back
}

export function packFor(deck) {
  return packs.get(deck.id)
}
