import { icon } from './icons.js'
import { dueCards, prepareDeck } from './leitner.js'
import { verbs, conjugate } from './conjugation.js'
import { forms, formTitle, rare } from './grammar.js'
import { moods, selection, selectedCards, spanishInfo } from './spanish.js'
import { countLabel, dueLabel } from './card-ui.js'

function option(key, label, active) {
  return `<option value="${key}" ${key === active ? 'selected' : ''}>${label}</option>`
}

// Keep the names distinguishable even in a narrow native select.
function shortTitle(key) {
  const title = formTitle(key)
  if (title.length < 26 && !rare.has(key)) return title
  return title.replace('Indicativo', 'Ind.').replace('Subjuntivo', 'Subj.')
    .replace('Pretérito ', '') + (rare.has(key) ? ' (selten)' : '')
}

function tenseOptions(active, inf, includeGroups) {
  const groups = Object.entries(moods).map(([id, mood]) => {
    if (mood === 'Imperativo' && inf === 'haber') return ''
    const keys = Object.keys(forms).filter(key => forms[key][0] === mood)
    return `<optgroup label="${mood}">
      ${includeGroups ? option(id, 'Alle · ' + mood, active) : ''}
      ${keys.map(key => option(key, shortTitle(key), active)).join('')}
    </optgroup>`
  })
  return groups.join('') + option('nonfinite', 'Grundformen', active)
}

export function filterButton(deck, filter) {
  if (deck.id !== 'es-verben') return ''
  const { inf, key } = filter
  const label = !inf && !key ? 'Verb & Zeit wählen' :
    [inf || 'Alle Verben', key && (moods[key] || formTitle(key))].filter(Boolean).join(' · ')
  return `<button class="course-filter" data-act="filter" data-id="${deck.id}" aria-haspopup="dialog">
    ${icon('language', 18)}<span>${label}</span>${icon('down', 15)}</button>`
}

export function filterDialog(showDialog, deck, filter, managing, apply) {
  const { inf, key } = filter
  const names = Object.keys(verbs).sort()
  showDialog('Verb & Zeit wählen', `
    <label>Verb<select name="inf">
      ${option('', 'Alle Verben', inf)}
      ${names.map(name => option(name, name + ' · ' + verbs[name].meaning, inf)).join('')}
    </select></label>
    <label>Zeit oder Modus<select name="key"></select></label>
    <p class="filter-count" aria-live="polite"></p>
    <button class="btn primary" type="submit"></button>`, () => {
    if (action.disabled) return
    apply(read())
  })
  const form = document.querySelector('#modal form')
  const fields = form.elements
  const action = form.querySelector('[type=submit]')
  const read = () => selection(fields.inf.value, fields.key.value)
  function refresh(tense) {
    fields.key.innerHTML = option('', 'Alle Formen', tense) + tenseOptions(tense, fields.inf.value, true)
    const preferred = selectedCards(deck.cards, read())
    const cards = selectedCards(prepareDeck(deck, preferred).cards, read())
    const due = dueCards(cards)
    action.disabled = !cards.length
    action.textContent = managing ? 'Anzeigen' : due.length ? 'Lernen' : 'Auswahl öffnen'
    form.querySelector('.filter-count').textContent = !cards.length ? 'Keine passenden Karten.' :
      managing ? countLabel(cards.length) : dueLabel(due) || 'Heute keine Karten fällig'
  }
  form.onchange = () => refresh(fields.key.value)
  refresh(key)
}

export function spanishFace(card, revealed) {
  const info = spanishInfo(card)
  if (!info) return ''
  const { inf, key, person, front, back } = info
  const answer = back.split('\n')
  if (!inf) return `
    <div class="grammar-face">
      <p class="${revealed ? 'prompt' : 'face'}">${front}</p>
      ${revealed ? `<p>${answer[0]}</p><p class="example" lang="es">${answer[1]}</p><p class="translation">${answer[2]}</p>` : ''}
    </div>`

  const verb = verbs[inf]
  const title = key === 'nonfinite' ? person || 'Infinitivo' : formTitle(key)
  const prompt = key === 'nonfinite' ? '' : person
  return `
    <div class="verb-face">
      <p class="tense" lang="es">${title}${rare.has(key) ? ' · selten' : ''}</p>
      ${person ? `<p class="infinitive" lang="es">${inf}</p><p class="translation">${verb.meaning}</p>`
        : `<p class="infinitive">${verb.meaning}</p>`}
      <div class="verb-answer">
        ${prompt ? `<span>${prompt}</span>` : ''}
        ${revealed ? `<strong lang="es">${answer[0]}</strong>` : prompt ? '<span class="blank">…</span>' : ''}
      </div>
      ${revealed && !person ? `<p class="example" lang="es">${answer[1]}</p><p class="translation">${answer[2]}</p>` : ''}
      ${revealed ? `<button class="link" data-act="reference">${icon('book', 17)}Konjugation ansehen</button>` : ''}
    </div>`
}

export function referenceDialog(showDialog, card) {
  const info = spanishInfo(card)
  const { inf, key } = info
  showDialog(inf, `
    <p class="subtitle">${verbs[inf].meaning}</p>
    <select name="tense" aria-label="Zeit oder Modus">${tenseOptions(key, inf, false)}</select>
    <div class="paradigm" aria-live="polite"></div>
    <button type="button" class="btn secondary" data-act="close">Zurück zur Karte</button>`)
  const select = document.querySelector('#modal select')
  function display() {
    const chosen = select.value
    const note = chosen === 'positive' && inf === 'estar' ? 'Bei tú verwendet man die reflexive Form „estate“.' :
      inf === 'haber' ? 'Als Hilfsverb hat haber alle Personalformen. Für „es gibt“ steht es im Singular, auch vor einem Plural.' :
      chosen === 'positive' && inf === 'poder' ? 'Der bejahte Imperativ von poder ist selten.' : ''
    document.querySelector('#modal .paradigm').innerHTML = `
      <table lang="es" aria-label="${formTitle(chosen)}">
        <tbody>${conjugate(inf, chosen).map(([person, value], index) =>
          `<tr ${chosen === key && info.row === index ? 'class="current"' : ''}>
            <th scope="row">${person}</th><td>${value}</td></tr>`).join('')}</tbody>
      </table>
      <p>${forms[chosen][2]}${note ? ' ' + note : ''}</p>`
  }
  select.onchange = display
  display()
}
