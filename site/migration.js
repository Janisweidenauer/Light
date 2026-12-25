import { decks, topics, legacy, originals } from './examples.js'

// Before topic navigation, ordinary cards had random IDs. Identify the old
// sets by their content, even after renames. Only known legacy cards are
// considered deleted when missing. A new pack is never mistaken for a deletion.
const prior = new Map(topics.map(t => [t.id, decks.filter(d => d.topicId === t.id)
  .flatMap(d => d.cards).filter(c => legacy.has(c.id))]))

function identify(deck) {
  if (deck.spanishVersion || deck.cards.some(c => c.id.startsWith('es1-') && originals.has(c.id))) return 'es'
  const backs = new Set(deck.cards.map(c => c.back))
  for (const [id, cards] of prior) {
    if (cards.filter(c => backs.has(c.back)).length >= 3) return id
  }
  return topics.find(t => t.name.toLowerCase() === deck.name.trim().toLowerCase())?.id
}

export function migrate(previous) {
  const groups = []
  const result = []
  const seen = new Set()
  const personal = []
  for (const old of previous) {
    const id = identify(old)
    if (!id || seen.has(id)) {
      personal.push(old)
      continue
    }
    seen.add(id)
    const base = topics.find(t => t.id === id)
    groups.push({ ...base, name: old.name, color: old.color, icon: old.icon, example: old.example })
    const incoming = new Map()
    const own = []
    for (const c of old.cards) {
      const match = prior.get(id).find(p => !incoming.has(p.id) && (p.front === c.front || p.back === c.back))
      const target = id === 'es' && c.id.startsWith('es1-') && originals.has(c.id) ? c.id : match?.id
      if (target) incoming.set(target, { ...c, id: target })
      else own.push(c)
    }
    const children = decks.filter(d => d.topicId === id)
    const destination = children.find(d => d.id.endsWith('-vokabeln')) ?? children[0]
    for (const d of children) {
      const cards = d.cards.filter(c => incoming.has(c.id) || !(legacy.has(c.id) ||
        (old.spanishVersion && c.id.startsWith('es1-')))).map(c => incoming.get(c.id) ?? c)
      if (d.id === destination.id) cards.unshift(...own)
      result.push({ ...d, cards, example: old.example })
    }
  }
  if (personal.length) {
    const group = { id: crypto.randomUUID(), name: 'Eigene Kästen', color: 'lilac', icon: 'cards', example: false }
    groups.unshift(group)
    for (const d of personal) result.push({ ...d, topicId: group.id, example: false })
  }
  const order = new Map(topics.map((topic, i) => [topic.id, i]))
  groups.sort((a, b) => (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1))
  return { version: 2, topics: groups, decks: result, removed: [] }
}
