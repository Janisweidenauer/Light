import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugate, verbs } from '../site/conjugation.js'
import { starterData } from '../site/data.js'
import { forms, rare } from '../site/grammar.js'
import { selectedCards, selection, spanishInfo } from '../site/spanish.js'
import { prepareDeck, round } from '../site/leitner.js'

const { decks } = starterData()
const spanish = decks.find(d => d.id === 'es-verben')
const select = (inf, key) => selectedCards(spanish.cards, selection(inf, key))
const answers = (inf, key) => conjugate(inf, key).map(([, form]) => form)

test('each available form for the 20 verbs has exactly one matching card', () => {
  assert.ok(Object.keys(verbs).length >= 20)
  assert.equal(Object.keys(forms).length, 19)
  for (const inf of Object.keys(verbs)) {
    for (const key of Object.keys(forms)) {
      const expected = answers(inf, key)
      const cards = select(inf, key).sort((a, b) => spanishInfo(a).row - spanishInfo(b).row)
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
  assert.deepEqual(select('haber', 'imperativo'), [])
})

test('haber distinguishes the auxiliary from impersonal hay and ha habido', () => {
  assert.deepEqual(answers('haber', 'present'), ['he', 'has', 'ha', 'hemos', 'habéis', 'han', 'hay'])
  assert.deepEqual(conjugate('haber', 'perfect'), [['unpersönlich', 'ha habido']])
  assert.deepEqual(answers('haber', 'subjPluperfect'), ['hubiera habido / hubiese habido'])
})

test('Spanish boxes and verb filters separate meanings, tenses and moods', () => {
  const rules = decks.find(d => d.id === 'es-regeln').cards
  assert.ok(decks.find(d => d.id === 'es-vokabeln').cards.length >= 18)
  assert.ok(select().length >= 2171)
  assert.ok(rules.length >= 30)
  for (const card of rules) assert.equal(card.back.split('\n').filter(Boolean).length, 3)
  assert.equal(select('', 'indicativo').length, 60 * Object.keys(verbs).length - 24)
  assert.equal(select('', 'subjuntivo').length, 36 * Object.keys(verbs).length - 15)
  assert.equal(select('', 'imperativo').length, 10 * (Object.keys(verbs).length - 1))
  assert.equal(select('tener', 'indicativo').length, 60)
  assert.equal(select('tener', 'present').length, 6)
  assert.equal(select('constructor', '__proto__'), spanish.cards)
  assert.equal(spanishInfo({ ...rules[0], back: 'Eigene Antwort' }), undefined)
})

test('the first ten cards are selected deliberately and advanced forms come last', () => {
  assert.deepEqual(round(spanish.cards), ['ser', 'estar', 'tener', 'ir', 'hacer',
    'ser-present-0', 'estar-present-0', 'tener-present-0', 'ir-present-0', 'hacer-present-0'].map(x => 'es1-' + x))
  const firstRare = spanish.cards.findIndex(c => rare.has(spanishInfo(c).key))
  assert.ok(firstRare > 1700)
  assert.ok(spanish.cards.slice(firstRare).every(c => rare.has(spanishInfo(c).key)))
})

test('focusing a new tense respects the overall cap and retains failed reviews', () => {
  const cards = [...spanish.cards]
  cards[0] = { ...cards[0], due: '2000-01-01' }
  const deck = prepareDeck({ ...spanish, cards }, select('tener', 'past'))
  assert.equal(deck.cards.filter(c => c.box === 1).length, 10)
  assert.equal(deck.cards[0].box, 1)
  const focused = selectedCards(deck.cards, selection('tener', 'past'))
  assert.equal(round(focused).length, 6)
})
