import { colors, subjects } from './icons.js'
import { intervals, calendarDay } from './leitner.js'

export const storageKey = 'light.decks.v1'
export const maxName = 60
export const maxSide = 5000

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    calendarDay(new Date(value + 'T12:00:00')) === value
}

function validText(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
}

// Validate both restored backups and stored state before using identifiers in the DOM.
export function parseData(raw) {
  const data = JSON.parse(raw)
  const ids = new Set()
  const checkId = id => {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,64}$/.test(id) || ids.has(id)) {
      throw new Error('Ungültige oder doppelte ID')
    }
    ids.add(id)
  }
  if (data.version !== 1 || !Array.isArray(data.decks)) throw new Error('Ungültiges Format')
  const decks = data.decks.map(({ id, name, color, icon, example, cards, spanishVersion }) => {
    checkId(id)
    if (!validText(name, maxName) || typeof color !== 'string' || !Object.hasOwn(colors, color) ||
        typeof icon !== 'string' || !Object.hasOwn(subjects, icon) || !Array.isArray(cards)) {
      throw new Error('Ungültiger Kasten')
    }
    return {
      id, name, color, icon, example: example === true,
      ...(spanishVersion === 1 ? { spanishVersion } : {}),
      cards: cards.map(({ id, front, back, box, due }) => {
        checkId(id)
        if (!validText(front, maxSide) || !validText(back, maxSide) ||
            !Number.isInteger(box) || box < 1 || box > intervals.length ||
            !(due === null ? box === 1 : validDate(due))) {
          throw new Error('Ungültige Karte')
        }
        return { id, front, back, box, due }
      }),
    }
  })
  return { version: 1, decks }
}
