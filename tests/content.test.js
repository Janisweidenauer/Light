import test from 'node:test'
import assert from 'node:assert/strict'
import { starterData, parseData, serialize } from '../site/data.js'
import { originals, legacy, decks } from '../site/examples.js'
import { newCard, prepareDeck, recordAnswer, round, dueCards, capacity, calendarDay } from '../site/leitner.js'

const initial = starterData()
const get = (id, data = initial) => data.decks.find(d => d.id === id)
const english = get('en-simple-past')
const now = new Date(2026, 11, 25, 16)
const day = calendarDay(now)
const tomorrow = calendarDay(now, 1)
const first = deck => deck.cards.filter(c => c.box === 1)
const snapshot = data => parseData(serialize(data))

test('topics have distinct boxes with a maximum of ten introductory cards', () => {
  assert.deepEqual(initial.topics.filter(t => ['es', 'en'].includes(t.id)).map(t => t.name), ['Spanisch', 'Englisch'])
  assert.deepEqual(initial.decks.filter(d => ['es-verben', 'es-vokabeln', 'es-regeln'].includes(d.id)).map(d => d.name), ['Verben', 'Vokabeln', 'Regeln'])
  assert.deepEqual(initial.decks.filter(d => ['en-simple-past', 'en-vokabeln', 'en-regeln'].includes(d.id)).map(d => d.name), ['Simple Past', 'Vokabeln', 'Regeln'])
  for (const d of initial.decks) {
    assert.equal(first(d).length, Math.min(10, d.cards.length))
    assert.equal(dueCards(d.cards).length, first(d).length)
    assert.ok(round(d.cards, true).every(id => first(d).some(c => c.id === id)))
  }
})

test('English begins with common verbs, gives both forms of be and includes translated examples', () => {
  const cards = english.cards
  assert.ok(cards.length >= 100)
  assert.equal(new Set(cards.map(c => c.front.split(' · ')[0])).size, cards.length)
  assert.deepEqual(first(english).map(c => c.back.split('\n')[0]),
    ['was / were', 'had', 'did', 'went', 'came', 'saw', 'got', 'made', 'said', 'took'])
  for (const c of cards) {
    const [past, example, translation] = c.back.split('\n')
    assert.ok(past.split(' / ').some(form => example.toLowerCase().split(/[^a-z]+/).includes(form)), c.id)
    assert.ok(translation.trim())
    assert.match(c.front, /Simple Past\?$/)
  }
  assert.match(originals.get('en-past-read').back, /red/)
  assert.match(originals.get('en-past-write').back, /^wrote\n/)
  assert.match(originals.get('en-past-speak').back, /^spoke\n/)
})

test('the daily limit persists through reload and refills on the next local date', () => {
  let deck = english
  for (const c of first(deck)) {
    deck = recordAnswer(deck, c, true, now)
    assert.ok(first(deck).length <= capacity)
  }
  assert.equal(first(deck).length, 0)
  const restored = snapshot({ ...initial, decks: [deck] }).decks[0]
  assert.deepEqual(round(prepareDeck(restored, null, day).cards, false, day), [])
  assert.equal(first(prepareDeck(restored, null, tomorrow)).length, 10)
  assert.equal(first(prepareDeck({ ...deck, intake: undefined }, null, day))[0].id, 'en-past-give')
})

test('reviews take precedence over introductions and overdue cards keep their deadlines', () => {
  let deck = recordAnswer(english, english.cards[0], false, now)
  assert.equal(first(deck).length, 10)
  assert.equal(round(deck.cards, false, day).length, 9)
  deck = prepareDeck(deck, null, tomorrow)
  assert.deepEqual(round(deck.cards, false, tomorrow), ['en-past-be'])
  assert.deepEqual(round(deck.cards, false, calendarDay(now, 4)), ['en-past-be'])
  assert.ok(!round(deck.cards, true).includes('en-past-write'))
})

test('an overflow of returning cards waits with its existing date and has priority over new ones', () => {
  const cards = english.cards.map((c, i) => i < 10 ? { ...c, box: 1, due: tomorrow } :
    i < 16 ? { ...c, box: 4, due: day } : c)
  let deck = prepareDeck({ ...english, cards }, null, day)
  for (const card of cards.slice(10, 16)) {
    deck = recordAnswer(deck, card, false, now)
    assert.equal(first(deck).length, 10)
  }
  assert.equal(deck.cards.filter(c => c.due === tomorrow && c.box === 0).length, 6)
  const tomorrowTime = new Date(2026, 11, 26, 12)
  for (const card of first(deck)) deck = recordAnswer(deck, card, true, tomorrowTime)
  assert.equal(first(deck).length, 10)
  assert.equal(round(deck.cards, false, tomorrow).length, 6)
  assert.ok(first(deck).slice(0, 6).every(c => c.due === tomorrow))
})

test('a series of daily rounds never exceeds the limit or duplicates cards', () => {
  let deck = english
  for (let j = 0; j < 50; j++) {
    const time = new Date(2026, 11, 25 + j, 14)
    const date = calendarDay(time)
    deck = prepareDeck(deck, null, date)
    const seen = new Set()
    let fresh = 0
    while (dueCards(deck.cards, date).length) {
      for (const id of round(deck.cards, false, date)) {
        const c = deck.cards.find(item => item.id === id)
        assert.ok(!seen.has(id) && c.box > 0)
        seen.add(id)
        if (!c.due) fresh++
        deck = recordAnswer(deck, c, (seen.size + j) % 4 !== 0, time)
        assert.ok(first(deck).length <= 10)
      }
    }
    assert.ok(fresh <= 10)
  }
  assert.ok(deck.cards.every(c => c.due))
})

test('custom text, progress and deletions survive, untouched text comes from the current catalogue', () => {
  const data = starterData()
  const deck = get('en-simple-past', data)
  const [learned, edited, removed] = deck.cards
  const userCard = newCard('Zeit', 'time')
  deck.cards = [userCard, { ...learned, box: 3, due: day }, { ...edited, back: 'Eigener Text' }, ...deck.cards.slice(3)]
  const raw = serialize(data)
  assert.ok(!raw.includes('was / were'))
  assert.ok(!raw.includes('es1-'))
  const again = get(deck.id, parseData(raw))
  assert.equal(again.cards[0].back, 'time')
  assert.equal(again.cards[1].box, 3)
  assert.equal(again.cards[2].back, 'Eigener Text')
  assert.equal(again.cards.find(c => c.id === removed.id), undefined)
  assert.ok(again.cards.some(c => c.id === 'en-past-deal'))
  const reduced = snapshot({ ...data, decks: data.decks.filter(d => d.id !== deck.id) })
  assert.equal(get(deck.id, snapshot(reduced)), undefined)
})

test('new packs and cards appear when a stored v2 backup has no record of them', () => {
  const raw = JSON.parse(serialize(initial))
  raw.decks = raw.decks.filter(d => d.id !== english.id)
  assert.equal(get(english.id, parseData(JSON.stringify(raw))).cards.length, english.cards.length)
  assert.deepEqual(parseData(JSON.stringify({ version: 1, decks: [] })).topics, [])
})

test('legacy Spanish reviews, manual edits and deleted forms survive the split', () => {
  const words = get('es-vokabeln').cards.map(c => newCard(c.front, c.back))
  const forms = get('es-verben').cards.map(c => ({ ...c, box: 1 }))
  const removed = forms.pop()
  forms[0] = { ...forms[0], box: 4, due: day }
  forms[1] = { ...forms[1], back: 'Bearbeitet' }
  words[0].back = 'Eigene Begrüßung'
  const personal = newCard('Fahrrad', 'bicicleta')
  const old = { id: 'random', name: 'Mi español', color: 'rose', icon: 'book', spanishVersion: 1,
    cards: [...words, ...forms, personal] }
  const data = snapshot(parseData(JSON.stringify({ version: 1, decks: [old] })))
  assert.equal(data.topics.length, 1)
  assert.equal(data.topics[0].name, old.name)
  const verbs = get('es-verben', data)
  assert.equal(verbs.cards[0].box, 4)
  assert.equal(verbs.cards[0].due, day)
  assert.equal(verbs.cards[1].back, 'Bearbeitet')
  assert.ok(!verbs.cards.some(c => c.id === removed.id))
  assert.equal(get('es-regeln', data).cards.length, 0)
  const vocab = get('es-vokabeln', data)
  assert.ok(vocab.cards.some(c => c.back === 'Eigene Begrüßung'))
  assert.ok(vocab.cards.some(c => c.id === personal.id))
})

test('original vocabulary sets get the new lessons once and custom boxes stay accessible', () => {
  const words = decks.find(d => d.id === 'en-vokabeln').cards.filter(c => legacy.has(c.id)).map(c => newCard(c.front, c.back))
  words[0] = { ...words[0], box: 3, due: day }
  const old = { id: 'old', name: 'English B1', icon: 'book', color: 'sun', cards: words }
  const custom = { ...old, id: 'other', name: 'Eigene Ideen', cards: [newCard('a', 'b')] }
  const migrated = snapshot(parseData(JSON.stringify({ version: 1, decks: [old, custom] })))
  assert.equal(get('en-simple-past', migrated).cards.length, english.cards.length)
  assert.equal(get('en-vokabeln', migrated).cards.filter(c => c.box === 3).length, 1)
  assert.deepEqual(get('other', migrated).cards, custom.cards)
  assert.equal(get('es-verben', migrated), undefined)
})

test('sparse backup validation rejects missing parents, ID collisions, wrong owners and invalid quotas', () => {
  for (const change of [{ topicId: 'missing' }, { id: 'en' }, { id: '"><x>' }, { cards: [{ id: 'en-past-go', due: day, box: 2 }] },
    { intake: { day, count: 11 } }, { intake: { day: '2026-02-31', count: 1 } }, { cards: [{ id: 'abc', due: null, box: 0 }] }]) {
    const data = JSON.parse(serialize(initial))
    Object.assign(data.decks[0], change)
    assert.throws(() => parseData(JSON.stringify(data)))
  }
})

test('only explicit title or appearance changes override future catalogue updates', () => {
  const data = starterData()
  const deck = get(english.id, data)
  deck.example = false
  deck.cards = recordAnswer(deck, deck.cards[0], true).cards
  const stored = JSON.parse(serialize(data)).decks.find(d => d.id === deck.id)
  assert.equal(stored.name, undefined)
  assert.equal(stored.color, undefined)
  assert.equal(stored.cards.length, 1)
  deck.name = 'Mein Simple Past'
  assert.equal(get(deck.id, snapshot(data)).name, deck.name)
})
