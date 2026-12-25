import test from 'node:test'
import assert from 'node:assert/strict'
import { calendarDay, newCard, dueCards, review, shuffledIds } from '../site/leitner.js'
import { parseData } from '../site/data.js'
import { starterDecks } from '../site/examples.js'

process.env.TZ = 'Europe/Berlin'
const day = new Date(2026, 11, 25, 23, 55)
const sample = newCard('Guten Morgen!', '¡Buenos días!')

test('a new card is immediately due in the first compartment', () => {
  assert.equal(sample.box, 1)
  assert.deepEqual(dueCards([sample], '2026-01-01'), [sample])
})

test('correct answers advance one compartment, capped at five', () => {
  for (const [box, next, due] of [
    [1, 2, '2026-12-27'], [2, 3, '2026-12-29'], [3, 4, '2027-01-02'],
    [4, 5, '2027-01-10'], [5, 5, '2027-01-10'],
  ]) {
    const card = Object.freeze({ ...sample, box })
    assert.deepEqual(review(card, true, day), { ...card, box: next, due })
  }
})

test('forgotten cards return to compartment one, due tomorrow', () => {
  for (let box = 1; box <= 5; box++) {
    const card = review({ ...sample, box }, false, day)
    assert.equal(card.box, 1)
    assert.equal(card.due, '2026-12-26')
  }
})

test('only new, overdue and currently due cards enter a session', () => {
  const cards = [sample, ...['2026-12-24', '2026-12-25', '2026-12-26'].map(due =>
    ({ ...newCard('Question', 'Answer'), due }))]
  const due = dueCards(cards, calendarDay(day))
  assert.deepEqual(due, cards.slice(0, 3))
  assert.deepEqual(shuffledIds(due).sort(), due.map(card => card.id).sort())
})

test('calendar math handles leap years and both daylight-saving transitions', () => {
  assert.equal(calendarDay(new Date(2024, 1, 28), 1), '2024-02-29')
  assert.equal(calendarDay(new Date(2026, 2, 28, 23, 59), 1), '2026-03-29')
  assert.equal(calendarDay(new Date(2026, 9, 25, 0, 1), 1), '2026-10-26')
})

test('the example decks survive a backup round trip with distinct cards', () => {
  const data = { version: 1, decks: starterDecks() }
  assert.deepEqual(parseData(JSON.stringify(data)), data)
  for (const deck of data.decks) {
    assert.equal(new Set(deck.cards.map(card => card.front)).size, deck.cards.length)
  }
  assert.deepEqual(parseData('{"version":1,"decks":[]}').decks, [])
})

test('malformed files, unsafe identifiers, duplicates and invalid schedules are rejected', () => {
  const deck = starterDecks()[0]
  const read = item => parseData(JSON.stringify({ version: 1, decks: [item] }))
  for (const invalid of [{ color: '__proto__' }, { icon: 'constructor' }, { id: '"><x>' },
    { cards: [sample, sample] }, { name: ' ' }, { name: null }]) {
    assert.throws(() => read({ ...deck, ...invalid }))
  }
  for (const invalid of [{ box: 0 }, { box: 6 }, { box: 1.5 }, { due: '2025-02-29' },
    { due: '01.08.2026' }, { back: '' }, { front: 123 }]) {
    assert.throws(() => read({ ...deck, cards: [{ ...sample, ...invalid }] }))
  }
})
