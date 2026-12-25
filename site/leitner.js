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
  return cards.filter(card => card.due === null || card.due <= day)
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
