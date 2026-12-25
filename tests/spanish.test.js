import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugate, verbs } from '../site/conjugation.js'
import { parseData } from '../site/data.js'
import { starterDecks } from '../site/examples.js'
import { forms, rare } from '../site/grammar.js'
import { newCard, calendarDay } from '../site/leitner.js'
import { addSpanishCards, selectedCards, selection, spanishInfo, spanishRound } from '../site/spanish.js'

const [spanish, other] = starterDecks()
const select = (...args) => selectedCards(spanish.cards, selection(...args))
const answers = (inf, key) => conjugate(inf, key).map(([, form]) => form)
const restored = decks => parseData(JSON.stringify({ version: 1, decks })).decks

test('each available form for the 20 verbs has exactly one matching card', () => {
  assert.equal(Object.keys(verbs).length, 20)
  assert.equal(Object.keys(forms).length, 19)
  for (const inf of Object.keys(verbs)) {
    for (const key of Object.keys(forms)) {
      const expected = answers(inf, key)
      const cards = select('verbs', inf, key)
      const size = key === 'nonfinite' ? 5 : forms[key][0] === 'Imperativo' ? (inf === 'haber' ? 0 : 5) :
        inf !== 'haber' ? 6 : key === 'present' ? 7 : expected[0].includes('habido') ? 1 : 6
      assert.equal(expected.length, size, inf + ' / ' + key)
      assert.deepEqual(cards.map(card => card.back.split('\n')[0]), expected)
      for (const [row, card] of cards.entries()) {
        assert.equal(spanishInfo(card).row, row)
        assert.doesNotMatch(card.front + card.back, /undefined|null|NaN/)
        assert.ok(card.back.trim())
      }
    }
  }
})

test('stem changes, irregular pasts, accents and participles are preserved', () => {
  assert.deepEqual(answers('tener', 'present'), ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'])
  assert.deepEqual(answers('ir', 'past'), ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'])
  assert.deepEqual(answers('ser', 'past'), answers('ir', 'past'))
  for (const [inf, key, index, value] of [
    ['ser', 'present', 0, 'soy'], ['ser', 'imperfect', 3, 'éramos'], ['ir', 'imperfect', 3, 'íbamos'],
    ['hacer', 'past', 2, 'hizo'], ['hacer', 'imperfect', 0, 'hacía'], ['ver', 'imperfect', 1, 'veías'],
    ['venir', 'present', 1, 'vienes'], ['poner', 'past', 5, 'pusieron'], ['dar', 'subj', 0, 'dé'],
    ['poder', 'past', 0, 'pude'], ['querer', 'future', 2, 'querrá'], ['saber', 'future', 4, 'sabréis'],
    ['salir', 'conditional', 0, 'saldría'], ['hacer', 'future', 0, 'haré'], ['volver', 'subj', 4, 'volváis'],
    ['pensar', 'present', 3, 'pensamos'], ['conocer', 'subj', 5, 'conozcan'], ['seguir', 'subj', 3, 'sigamos'],
    ['sentir', 'nonfinite', 1, 'sintiendo'], ['ser', 'subjPast', 3, 'fuéramos / fuésemos'],
    ['decir', 'subjPast', 4, 'dijerais / dijeseis'], ['volver', 'perfect', 3, 'hemos vuelto'],
    ['poner', 'pluperfect', 1, 'habías puesto'], ['hacer', 'futurePerfect', 5, 'habrán hecho'],
    ['ver', 'conditionalPerfect', 4, 'habríais visto'], ['ir', 'subjPerfect', 0, 'haya ido'],
    ['decir', 'subjPluperfect', 3, 'hubiéramos dicho / hubiésemos dicho'],
    ['tener', 'subjFuture', 3, 'tuviéremos'], ['hacer', 'subjFuturePerfect', 2, 'hubiere hecho'],
    ['decir', 'anterior', 2, 'hubo dicho'],
  ]) assert.equal(answers(inf, key)[index], value, inf + ' / ' + key)
})

test('commands use five persons, with no yo or auxiliary haber', () => {
  assert.deepEqual(answers('ir', 'positive'), ['ve', 'vaya', 'vamos / vayamos', 'id', 'vayan'])
  assert.deepEqual(answers('ir', 'negative'), ['no vayas', 'no vaya', 'no vayamos', 'no vayáis', 'no vayan'])
  for (const [inf, command] of Object.entries({
    decir: 'di', estar: 'estate', hacer: 'haz', poner: 'pon', salir: 'sal', ser: 'sé', tener: 'ten', venir: 'ven',
  })) assert.equal(answers(inf, 'positive')[0], command)
  assert.deepEqual(select('verbs', 'haber', 'imperativo'), [])
})

test('haber distinguishes the auxiliary from impersonal hay and ha habido', () => {
  assert.deepEqual(answers('haber', 'present'), ['he', 'has', 'ha', 'hemos', 'habéis', 'han', 'hay'])
  assert.deepEqual(conjugate('haber', 'perfect'), [['unpersönlich', 'ha habido']])
  assert.deepEqual(answers('haber', 'subjPluperfect'), ['hubiera habido / hubiese habido'])
})

test('sections, verbs, moods and tenses filter independently', () => {
  assert.equal(select('words').length, 18)
  assert.equal(select('verbs').length, 2171)
  assert.equal(select('grammar').length, 30)
  for (const card of select('grammar')) assert.equal(card.back.split('\n').filter(Boolean).length, 3)
  assert.equal(select('verbs', '', 'indicativo').length, 1176)
  assert.equal(select('verbs', '', 'subjuntivo').length, 705)
  assert.equal(select('verbs', '', 'imperativo').length, 190)
  assert.equal(select('verbs', 'tener', 'indicativo').length, 60)
  assert.equal(select('verbs', 'tener', 'present').length, 6)
  assert.equal(select('verbs', 'constructor', '__proto__').length, 2171)
  assert.equal(select('unknown', 'tener', 'present'), spanish.cards)
})

test('older decks and backups keep edits, names, schedules, and user cards on a single upgrade', () => {
  const { spanishVersion, ...old } = spanish
  old.cards = select('words').map(card => ({ ...card }))
  old.name = 'Español A2'
  old.example = false
  Object.assign(old.cards[0], { back: '¡Buen día!', box: 4, due: '2027-01-02' })
  old.cards.push(newCard('Hund', 'perro'))
  const upgraded = addSpanishCards(restored([old, other]))
  assert.equal(upgraded[0].spanishVersion, spanishVersion)
  assert.equal(upgraded[0].cards.length, spanish.cards.length + 1)
  assert.equal(upgraded[0].name, old.name)
  assert.deepEqual(upgraded[0].cards.slice(0, old.cards.length), old.cards)
  assert.deepEqual(upgraded[1], other)
  upgraded[0].cards.pop()
  const edited = upgraded[0].cards.at(-1)
  edited.back = 'Eigene Antwort'
  assert.equal(spanishInfo(edited), undefined)
  const backup = restored(upgraded)
  assert.equal(addSpanishCards(backup), backup)
  assert.deepEqual(backup, upgraded)
  assert.deepEqual(addSpanishCards([other]), [other])
  const existing = newCard('sagen', 'decir')
  const [named] = addSpanishCards([{ ...old, name: 'Spanisch', cards: [existing] }])
  assert.deepEqual(named.cards.filter(card => card.front === 'sagen'), [existing])
})

test('short rounds prioritize the oldest reviews, then common forms, and exclude future reviews', () => {
  const [first, second, third] = select('verbs', 'dar', 'past')
  const due = { ...first, due: calendarDay() }
  const older = { ...second, due: calendarDay(new Date(), -2) }
  const later = { ...third, due: calendarDay(new Date(), 1) }
  const common = select('verbs', '', 'present')
  const unusual = select('verbs').filter(card => rare.has(spanishInfo(card).key))
  const ids = spanishRound([later, due, ...unusual, older, ...common], false)
  assert.equal(ids.length, 12)
  assert.equal(new Set(ids).size, 12)
  assert.deepEqual(ids.slice(0, 2), [older.id, due.id])
  assert.ok(ids.slice(2).every(id => common.some(card => card.id === id)))
  assert.deepEqual(spanishRound([later], false), [])
  assert.deepEqual(spanishRound([later], true), [later.id])
  assert.equal(spanishRound(unusual, false).length, 12)
})
