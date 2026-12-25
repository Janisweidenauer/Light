import { icon } from './icons.js'
import { dueCards } from './leitner.js'
import { verbs, conjugate } from './conjugation.js'
import { forms, formTitle, rare } from './grammar.js'
import { sections, moods, selection, selectedCards, spanishInfo, roundSize } from './spanish.js'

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

export function spanishStatus(due) {
  const fresh = due.filter(card => card.due === null).length
  const reviews = due.length - fresh
  return [reviews && reviews.toLocaleString('de-DE') + ' fällig', fresh && fresh.toLocaleString('de-DE') + ' neu']
    .filter(Boolean).join(' · ')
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
  if (!deck.spanishVersion) return ''
  const { section, inf, key } = filter
  const label = section === 'all' ? 'Lernstoff wählen' : section === 'verbs' ?
    [inf || 'Alle Verben', key && (moods[key] || formTitle(key))].filter(Boolean).join(' · ') :
    sections[section]
  return `<button class="course-filter" data-act="filter" data-id="${deck.id}" aria-haspopup="dialog">
    ${icon('language', 18)}<span>${label}</span>${icon('down', 15)}</button>`
}

// The only values inserted in the lesson controls come from the fixed catalog.
export function filterDialog(showDialog, deck, filter, managing, apply) {
  const { section, inf, key } = filter
  const names = Object.keys(verbs).sort()
  showDialog('Lernstoff wählen', `
    <label>Bereich<select name="section">
      ${Object.entries(sections).map(([id, name]) =>
        option(id, id === 'verbs' ? 'Verben & Konjugationen' : name, section)).join('')}
    </select></label>
    <div class="verb-fields">
      <label>Verb<select name="inf">
        ${option('', 'Alle Verben', inf)}
        ${names.map(name => option(name, name + ' · ' + verbs[name].meaning, inf)).join('')}
      </select></label>
      <label>Zeit oder Modus<select name="key"></select></label>
    </div>
    <p class="filter-count" aria-live="polite"></p>
    <button class="btn primary" type="submit"></button>`, () => {
    const chosen = read()
    const cards = selectedCards(deck.cards, chosen)
    if (cards.length) apply(chosen, !dueCards(cards).length)
  })
  const form = document.querySelector('#modal form')
  const fields = form.elements
  const read = () => selection(fields.section.value, fields.inf.value, fields.key.value)
  function refresh(tense) {
    form.querySelector('.verb-fields').hidden = fields.section.value !== 'verbs'
    fields.key.innerHTML = option('', 'Alle Formen', tense) + tenseOptions(tense, fields.inf.value, true)
    const cards = selectedCards(deck.cards, read())
    const due = dueCards(cards)
    const action = form.querySelector('[type=submit]')
    action.disabled = !cards.length
    const n = Math.min(due.length || cards.length, roundSize)
    action.textContent = managing ? 'Anzeigen' : due.length ? 'Lernen' : 'Frei üben'
    form.querySelector('.filter-count').textContent = !cards.length ? 'Keine passenden Karten.' :
      (due.length ? spanishStatus(due) : 'Heute nichts mehr fällig') +
      (!managing && n < (due.length || cards.length) ? ` · ${n} pro Runde` : '')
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
