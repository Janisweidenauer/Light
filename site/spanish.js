import { verbs, conjugate } from './conjugation.js'
import { forms, formTitle, usageQuestion, contrasts, rare } from './grammar.js'
import { dueCards, shuffledIds } from './leitner.js'

export const sections = {
  all: 'Alle Karten', verbs: 'Verben', grammar: 'Zeiten & Modi', words: 'Wortschatz & eigene Karten',
}
export const moods = { indicativo: 'Indicativo', subjuntivo: 'Subjuntivo', imperativo: 'Imperativo' }
export const roundSize = 12

// IDs are independent of deck order, display labels and translations. The stored
// cards stay ordinary, editable Leitner cards, including in an exported backup.
const catalog = new Map()
function add(id, front, back, info) {
  catalog.set('es1-' + id, { front, back, ...info })
}

for (const [inf, verb] of Object.entries(verbs)) {
  add(inf, verb.meaning, inf + '\n' + verb.example, { section: 'verbs', inf, key: 'nonfinite', row: 0 })
}
for (const [index, [question, ...lines]] of contrasts.entries()) {
  add('note-' + index, question, lines.join('\n'), { section: 'grammar' })
}
for (const [key, [, , ...lines]] of Object.entries(forms)) {
  const title = formTitle(key)
  add('use-' + key, usageQuestion(key), lines.join('\n'), { section: 'grammar', key })
  for (const [inf, verb] of Object.entries(verbs)) {
    for (const [row, [person, answer]] of conjugate(inf, key).entries()) {
      if (key === 'nonfinite' && row === 0) continue
      const label = key === 'nonfinite' ? person : title + ' · ' + person
      const front = inf + ' (' + verb.meaning + ')\n' + label
      add(inf + '-' + key + '-' + row, front, answer, { section: 'verbs', inf, key, row, person })
    }
  }
}

export function spanishInfo(card) {
  const info = catalog.get(card.id)
  // Respect user edits in the study view, even on a built-in card.
  if (info?.front === card.front && info.back === card.back) return info
}

export function addSpanishCards(decks) {
  if (decks.some(deck => deck.spanishVersion === 1)) return decks
  // Old versions used random IDs and cleared 'example' on the first review.
  // Recognise the original deck even if renamed, or a single deck named Spanisch.
  const markers = ['¡Buenos días!', 'la estación de tren', '¿Dónde está la playa?', 'Un vaso de agua, por favor.', '¿Cómo te llamas?']
  const original = decks.find(deck => markers.filter(back => deck.cards.some(c => c.back === back)).length >= 3)
  const named = decks.filter(deck => deck.name.trim().toLowerCase() === 'spanisch')
  const target = original ?? (named.length === 1 ? named[0] : null)
  if (!target) return decks
  const ids = new Set(decks.flatMap(deck => [deck.id, ...deck.cards.map(card => card.id)]))
  const fronts = new Set(target.cards.map(card => card.front))
  const cards = [...target.cards]
  for (const [id, { front, back }] of catalog) {
    if (!ids.has(id) && !fronts.has(front)) cards.push({ id, front, back, box: 1, due: null })
  }
  return decks.map(deck => deck === target ? { ...deck, cards, spanishVersion: 1 } : deck)
}

export function selection(section, inf, key) {
  return {
    section: Object.hasOwn(sections, section) ? section : 'all',
    inf: section === 'verbs' && Object.hasOwn(verbs, inf) ? inf : '',
    key: section === 'verbs' && (Object.hasOwn(forms, key) || Object.hasOwn(moods, key)) ? key : '',
  }
}

export function selectedCards(cards, { section, inf, key }) {
  if (section === 'all') return cards
  return cards.filter(card => {
    const info = catalog.get(card.id)
    if (!info) return section === 'words'
    if (section !== info.section || (inf && inf !== info.inf)) return false
    return !key || key === info.key || moods[key] === forms[info.key][0]
  })
}

// Review due cards first. Unlock common forms before the literary tenses.
// In a focused round, all persons of a chosen verb and tense fit together.
function level(card) {
  const item = catalog.get(card.id)
  if (!item) return 0
  if (rare.has(item.key)) return 4
  if (item.section === 'grammar' || item.key === 'present' || !item.person) return 0
  if (['past', 'imperfect', 'perfect', 'nonfinite'].includes(item.key)) return 1
  if (['future', 'conditional', 'subj', 'positive', 'negative'].includes(item.key)) return 2
  return 3
}

export function spanishRound(cards, practice) {
  if (practice) return shuffledIds(cards).slice(0, roundSize)
  const eligible = dueCards(cards)
  const review = eligible.filter(card => card.due !== null).sort((a, b) => a.due.localeCompare(b.due))
  const ids = review.slice(0, roundSize).map(card => card.id)
  const fresh = eligible.filter(card => card.due === null)
  for (let rank = 0; rank <= 4 && ids.length < roundSize; rank++) {
    const pool = fresh.filter(card => level(card) === rank)
    ids.push(...shuffledIds(pool).slice(0, roundSize - ids.length))
  }
  return ids
}
