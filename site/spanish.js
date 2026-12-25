import { verbs, conjugate } from './conjugation.js'
import { forms, formTitle, usageQuestion, contrasts, rare } from './grammar.js'

export const moods = { indicativo: 'Indicativo', subjuntivo: 'Subjuntivo', imperativo: 'Imperativo' }
const catalog = new Map()
const verbCards = []
const grammarCards = []

function add(cards, id, front, back, info) {
  const card = { id, front, back }
  catalog.set(id, { ...card, ...info })
  cards.push(card)
}

// Keep the original IDs even when the curriculum changes. Start with a
// meaning and the most useful persons before expanding to the whole tense.
const entries = Object.entries(verbs)
function addMeaning(inf, verb) {
  add(verbCards, 'es1-' + inf, verb.meaning, inf + '\n' + verb.example, { inf, key: 'nonfinite', row: 0 })
}
function addForms(inf, verb, key, rows) {
  for (const [row, [person, answer]] of conjugate(inf, key).entries()) {
    if (rows && !rows.includes(row)) continue
    if (key === 'nonfinite' && row === 0) continue
    const label = key === 'nonfinite' ? person : formTitle(key) + ' · ' + person
    add(verbCards, 'es1-' + inf + '-' + key + '-' + row, inf + ' (' + verb.meaning + ')\n' + label,
      answer, { inf, key, row, person })
  }
}
for (let offset = 0; offset < entries.length; offset += 5) {
  const group = entries.slice(offset, offset + 5)
  for (const [inf, verb] of group) addMeaning(inf, verb)
  for (const [inf, verb] of group) addForms(inf, verb, 'present', [0])
  for (const [inf, verb] of group) addForms(inf, verb, 'present', [1, 2, 6])
  for (const [inf, verb] of group) addForms(inf, verb, 'present', [3, 4, 5])
}
const elementary = ['nonfinite', 'perfect', 'past', 'imperfect', 'future', 'conditional', 'positive', 'negative', 'subj']
const later = Object.keys(forms).filter(key => key !== 'present' && !elementary.includes(key) && !rare.has(key))
for (const key of [...elementary, ...later, ...rare]) {
  for (const [inf, verb] of entries) addForms(inf, verb, key)
}

for (const { id, lines: [front, ...lines] } of contrasts) {
  add(grammarCards, id, front, lines.join('\n'), {})
}
for (const [key, [, , ...lines]] of Object.entries(forms)) {
  add(grammarCards, 'es1-use-' + key, usageQuestion(key), lines.join('\n'), { key })
}
const grammarOrder = ['note-0', 'use-present', 'note-4', 'note-5', 'note-6', 'note-7', 'note-8',
  'use-nonfinite', 'use-perfect', 'use-past', 'use-imperfect', 'note-3', 'note-9', 'note-2',
  'use-positive', 'use-negative', 'use-future', 'use-conditional', 'note-1', 'use-subj', 'note-10']
function rank(card) {
  const index = grammarOrder.indexOf(card.id.slice(4))
  return index !== -1 ? index : rare.has(catalog.get(card.id).key) ? 1000 : 100
}
grammarCards.sort((a, b) => rank(a) - rank(b))
export { verbCards, grammarCards }

export function spanishInfo(card) {
  const info = catalog.get(card.id)
  if (info?.front === card.front && info.back === card.back) return info
}
export function selection(inf, key) {
  return {
    inf: Object.hasOwn(verbs, inf) ? inf : '',
    key: Object.hasOwn(forms, key) || Object.hasOwn(moods, key) ? key : '',
  }
}
export function selectedCards(cards, { inf, key }) {
  if (!key && !inf) return cards
  return cards.filter(card => {
    const info = catalog.get(card.id)
    if (!info?.inf || (inf && inf !== info.inf)) return false
    return !key || key === info.key || moods[key] === forms[info.key][0]
  })
}
