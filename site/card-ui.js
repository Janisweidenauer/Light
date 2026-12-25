import { unchanged, packFor } from './examples.js'

export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])

export const countLabel = n => n === 1 ? '1 Karte' : n.toLocaleString('de-DE') + ' Karten'
export function dueLabel(due) {
  const fresh = due.filter(c => !c.due).length
  const repeats = due.length - fresh
  return [repeats && repeats + ' fällig', fresh && fresh + ' neu'].filter(Boolean).join(' · ')
}

export function englishFace(deck, card, revealed) {
  const kind = packFor(deck)?.kind
  if (!['simple-past', 'english-rules'].includes(kind) || !unchanged(card)) return ''
  const [answer, example, translation, note] = card.back.split('\n').map(escapeHTML)
  if (kind === 'english-rules') return `
    <div class="grammar-face">
      <p class="${revealed ? 'prompt' : 'face'}">${escapeHTML(card.front)}</p>
      ${revealed ? `<p>${answer}</p><p class="example" lang="en">${example}</p><p class="translation">${translation}</p>` : ''}
    </div>`

  const [verb, meaning] = card.front.split('\n')[0].split(' · ').map(escapeHTML)
  return `
    <div class="past-face">
      <p class="tense">Wie lautet das Simple Past?</p>
      <p class="base" lang="en">${verb}${revealed ? ` <span>→</span> <strong>${answer}</strong>` : ''}</p>
      <p class="translation">${meaning}</p>
      ${revealed ? `<p class="example" lang="en">${example}</p><p class="translation">${translation}</p>
        ${note ? `<p class="form-note">${note}</p>` : ''}` : ''}
    </div>`
}
