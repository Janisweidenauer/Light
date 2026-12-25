import { calendarDay, dueCards, intervals, newCard, shuffledIds, capacity, prepareDeck, recordAnswer, round } from './leitner.js'
import { colors, icon, subjects } from './icons.js'
import { packFor } from './examples.js'
import { maxName, maxSide, parseData, serialize, storageKey, previousKey, starterData } from './data.js'
import { selectedCards, selection } from './spanish.js'
import { filterButton, filterDialog, spanishFace, referenceDialog } from './spanish-ui.js'
import { countLabel, dueLabel, englishFace, escapeHTML } from './card-ui.js'

const $ = selector => document.querySelector(selector)
const app = $('#app')
const modal = $('#modal')
const menu = $('#menu')
const header = $('#header')
const notice = $('#notice')
const warning = $('#warning')
const systemDark = matchMedia('(prefers-color-scheme: dark)')

const topicById = id => data.topics.find(t => t.id === id)
const children = id => data.decks.filter(d => d.topicId === id)
const deckById = id => data.decks.find(d => d.id === id)
const cardById = (deck, id) => deck.cards.find(card => card.id === id)
const iconButton = (action, symbol, label, attrs = '') =>
  `<button class="icon-btn" data-act="${action}" title="${escapeHTML(label)}" aria-label="${escapeHTML(label)}" ${attrs}>${icon(symbol, 22)}</button>`

function dayLabel(day) {
  if (!day || day <= calendarDay()) return 'Heute'
  if (day === calendarDay(new Date(), 1)) return 'Morgen'
  return new Date(day + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })
}

let noticeTimer
function notify(text) {
  if (modal.open) {
    let error = modal.querySelector('.form-error')
    if (!error) {
      error = document.createElement('p')
      error.className = 'form-error'
      error.setAttribute('role', 'alert')
      modal.querySelector('form').append(error)
    }
    error.textContent = text
    error.scrollIntoView({ block: 'nearest' })
    return
  }
  notice.textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.textContent = '' }, 3000)
}

function warn(text) {
  warning.hidden = false
  warning.textContent = text
}

let data
let saved = null
let temporary = false
let session = null
let today = calendarDay()
let filter = selection()
let listLimit = 36

let currentTopic = null
let currentDeck = null
let compartment = null
let search = ''

function load() {
  let raw
  try {
    saved = localStorage.getItem(storageKey)
    raw = saved ?? localStorage.getItem(previousKey)
    data = raw === null ? starterData() : parseData(raw)
    if (saved === null) {
      const initial = serialize(data)
      localStorage.setItem(storageKey, initial)
      saved = initial
    }
  } catch {
    temporary = true
    if (raw && !data) {
      warn('Karten konnten nicht gelesen werden. Der bisherige Speicher bleibt unverändert. Änderungen gelten nur bis zum Neuladen.')
      data = { version: 2, decks: [], topics: [], removed: [] }
    } else {
      warn('Speichern ist nicht möglich. Sichere deine Karten in den Einstellungen, bevor du diese Seite schließt oder neu lädst.')
      data ??= starterData()
    }
  }
}

function save(next) {
  if (!temporary) {
    try {
      if (localStorage.getItem(storageKey) !== saved) {
        notify('In einem anderen Tab gab es Änderungen. Bitte lade die Seite neu.')
        return false
      }
      const raw = serialize(next)
      localStorage.setItem(storageKey, raw)
      saved = raw
    } catch {
      notify('Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.')
      return false
    }
  }
  data = next
  return true
}

function updateDeck(deck) {
  const changed = prepareDeck({ ...deck, example: false })
  return save({ ...data, decks: data.decks.map(d => d.id === deck.id ? changed : d) })
}

function planned(deck, focus = filter) {
  const preferred = deck.id === 'es-verben' ? selectedCards(deck.cards, focus) : null
  return prepareDeck(deck, preferred)
}
function setTheme() {
  const selected = document.documentElement.dataset.theme
  const dark = selected ? selected === 'dark' : systemDark.matches
  document.documentElement.dataset.mode = dark ? 'dark' : 'light'
  $('meta[name="theme-color"]').content = dark ? '#191a1c' : '#faf9f6'
  header.innerHTML = `
    <a class="brand" href="#" aria-label="Light – Themen"><img src="./light.svg" alt="" width="34" height="34">Light</a>
    <div class="tools">
      ${iconButton('theme', dark ? 'sun' : 'moon', dark ? 'Heller Modus' : 'Dunkler Modus')}
      ${iconButton('settings', 'settings', 'Einstellungen')}
    </div>`
}
systemDark.addEventListener('change', setTheme)

function topicTile(topic) {
  const list = children(topic.id)
  const n = list.length
  const label = n === 0 ? 'Kasten anlegen' : n === 1 ? '1 Kasten' : n + ' Kästen'
  const name = escapeHTML(topic.name)
  const due = list.flatMap(deck => dueCards(deck.cards, today)).filter(c => c.due !== null).length
  return `
    <article class="deck ${topic.color}">
      <button class="open-deck" data-act="topic" data-id="${topic.id}" aria-label="${name} – ${label}">
        <span class="pocket-back"></span>
        ${n ? '<span class="paper paper-1"></span><span class="paper paper-2"></span><span class="paper paper-3"></span>' : ''}
        <span class="pocket">
          <span class="subject">${icon(topic.icon, 34)}</span>
          <span class="deck-info">
            <span class="deck-name" dir="auto">${name}</span>
            <span class="deck-meta">${label}${due ? ' · ' + due + ' fällig' : ''}</span>
          </span>
          <span class="start-arrow">${icon(n ? 'arrow' : 'plus', 21)}</span>
        </span>
      </button>
      ${menuButton(topic)}
    </article>`
}

function menuButton(item) {
  return iconButton('menu', 'more', 'Optionen für ' + item.name,
    `data-id="${item.id}" aria-haspopup="true" aria-expanded="false"`)
}

function home() {
  document.title = 'Light · Themen'
  app.innerHTML = `
    <div class="title-row">
      <h1>Themen</h1>
      <button class="btn primary" data-act="new-topic">${icon('plus', 19)}Neues Thema</button>
    </div>
    ${data.topics.length
      ? `<div class="grid">${data.topics.map(topicTile).join('')}</div>`
      : `<div class="empty">${icon('cards', 40)}<h2>Noch keine Themen</h2>
          <p>Lege dein erstes Thema mit eigenen Kästen an.</p></div>`}
    <div class="help-row"><button data-act="help" class="link">${icon('help', 17)}Wie funktioniert Leitner?</button></div>`
}

function deckRow(deck) {
  const due = dueCards(deck.cards, today)
  const subtitle = packFor(deck)?.subtitle
  const status = !deck.cards.length ? 'Karte hinzufügen' : dueLabel(due) || 'Heute fertig'
  const name = escapeHTML(deck.name)
  return `
    <article class="box-row ${deck.color}">
      <button data-act="start" data-id="${deck.id}" class="box-open">
        <span class="box-symbol">${icon(deck.icon, 26)}</span>
        <span class="box-main">
          <strong dir="auto">${name}</strong>
          <span>${subtitle ? escapeHTML(subtitle) + ' · ' : ''}${status}</span>
        </span>
        ${icon(!deck.cards.length ? 'plus' : due.length ? 'arrow' : 'check', 20)}
      </button>
      ${menuButton(deck)}
    </article>`
}

function topicView(topic) {
  document.title = topic.name + ' · Light'
  const boxes = children(topic.id)
  app.innerHTML = `
    <section class="topic-view ${topic.color}">
      <button data-act="home" class="link back">${icon('back', 19)}Themen</button>
      <div class="title-row">
        <h1 dir="auto">${escapeHTML(topic.name)}</h1>
        <button class="btn primary" data-act="new-deck" data-id="${topic.id}">${icon('plus', 19)}Neuer Kasten</button>
      </div>
      ${boxes.length ? `<div class="box-list">${boxes.map(deckRow).join('')}</div>` :
        '<div class="empty"><h2>Noch keine Kästen</h2><p>Lege deinen ersten Kasten an.</p></div>'}
    </section>`
}

let menuOpener
function showMenu(button) {
  const id = button.dataset.id
  const deck = deckById(id)
  menuOpener = button
  button.setAttribute('aria-expanded', 'true')
  const actions = deck ? [
    ['new-card', 'plus', 'Karte hinzufügen'],
    ...(deck.id === 'es-verben' ? [['filter', 'language', 'Verb & Zeit wählen']] : []),
    ['manage', 'cards', 'Karten verwalten'],
    ['edit-deck', 'edit', 'Kasten bearbeiten'],
    ['delete-deck', 'trash', 'Kasten löschen'],
  ] : [
    ['new-deck', 'plus', 'Neuer Kasten'],
    ['edit-topic', 'edit', 'Thema bearbeiten'],
    ['delete-topic', 'trash', 'Thema löschen'],
  ]
  menu.innerHTML = actions.map(([act, symbol, label]) =>
    `<button data-act="${act}" data-id="${id}">${icon(symbol, 18)}${label}</button>`).join('')
  menu.showPopover({ source: button })
  const rect = button.getBoundingClientRect()
  menu.style.left = Math.max(12, Math.min(rect.right - menu.offsetWidth + 4, innerWidth - menu.offsetWidth - 12)) + 'px'
  menu.style.top = (rect.bottom + menu.offsetHeight + 10 < innerHeight ?
    rect.bottom + 3 : Math.max(8, rect.top - menu.offsetHeight - 3)) + 'px'
  menu.querySelector('button').focus({ preventScroll: true })
}
menu.addEventListener('toggle', e => {
  if (e.newState === 'closed') menuOpener?.setAttribute('aria-expanded', 'false')
})
for (const event of ['resize', 'scroll']) {
  window.addEventListener(event, () => { if (menu.matches(':popover-open')) menu.hidePopover() })
}

function showDialog(title, body, submit) {
  modal.innerHTML = `
    <div class="modal-head">
      <h2 id="modal-title">${title}</h2>
      ${iconButton('close', 'close', 'Schließen')}
    </div>
    <form>${body}</form>`
  const form = modal.querySelector('form')
  form.onsubmit = event => {
    event.preventDefault()
    for (const field of form.querySelectorAll('input[required],textarea[required]')) {
      if (!field.value.trim()) {
        field.setCustomValidity('Bitte fülle dieses Feld aus.')
        field.reportValidity()
        field.oninput = () => field.setCustomValidity('')
        return
      }
    }
    submit?.(new FormData(form), event.submitter?.value)
  }
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  form.querySelector('[autofocus]')?.focus()
}

function confirmAction(title, text, label, action, destination = '') {
  showDialog(title, `
    <p>${escapeHTML(text)}</p>
    <div class="actions">
      <button type="button" class="btn quiet" data-act="close">Abbrechen</button>
      <button type="submit" class="btn danger">${label}</button>
    </div>`, () => {
    if (action()) {
      modal.close()
      session = null
      navigate(destination)
    }
  })
}

function itemForm(isTopic, existing, parentId) {
  const parent = topicById(parentId ?? existing?.topicId)
  const object = isTopic ? 'Thema' : 'Kasten'
  const title = existing ? object + ' bearbeiten' : isTopic ? 'Neues Thema' : 'Neuer Kasten'
  const options = (field, choices, selected) => Object.entries(choices).map(([value, name]) =>
    `<label class="choice ${field === 'color' ? value : ''}" title="${name}">
      <input type="radio" name="${field}" aria-label="${name}" value="${value}" ${value === selected ? 'checked' : ''}>
      <span>${icon(field === 'color' ? 'check' : value, 22)}</span></label>`
  ).join('')
  showDialog(title, `
    <label>Name<input name="name" type="text" placeholder="${isTopic ? 'z. B. Französisch' : 'z. B. Vokabeln'}"
      required maxlength="${maxName}" value="${escapeHTML(existing?.name ?? '')}" autocomplete="off" autofocus></label>
    ${!isTopic && existing ? `<label>Thema<select name="topicId">
      ${data.topics.map(t => `<option value="${t.id}" ${parent.id === t.id ? 'selected' : ''}>${escapeHTML(t.name)}</option>`).join('')}
    </select></label>` : ''}
    <fieldset><legend>Farbe</legend><div class="choices colors">${options('color', colors, existing?.color ?? parent?.color ?? 'sun')}</div></fieldset>
    <fieldset><legend>Symbol</legend><div class="choices">${options('icon', subjects, existing?.icon ?? 'cards')}</div></fieldset>
    <button class="btn primary wide" type="submit">${existing ? 'Speichern' : object + ' erstellen'}</button>`, form => {
    const item = { id: crypto.randomUUID(), ...existing, name: form.get('name').trim(),
      icon: form.get('icon'), color: form.get('color'), example: false }
    if (isTopic) {
      const topics = existing ? data.topics.map(t => t.id === item.id ? item : t) : [item, ...data.topics]
      if (!save({ ...data, topics })) return
      modal.close()
      if (existing) render()
      else navigate('thema/' + item.id)
    } else {
      item.topicId = form.get('topicId') ?? parent.id
      if (existing) {
        if (updateDeck(item)) navigate('thema/' + item.topicId)
      } else {
        item.cards = []
        if (!save({ ...data, decks: [item, ...data.decks] })) return
        navigate('karten/' + item.id)
        cardForm(item)
      }
    }
  })
}

function cardForm(deck, card) {
  const editing = Boolean(card)
  const field = (side, label, placeholder) =>
    `<label>${label}<textarea name="${side}" rows="3" placeholder="${placeholder}" required maxlength="${maxSide}"
      dir="auto" ${side === 'front' ? 'autofocus' : ''}>${escapeHTML(card?.[side] ?? '')}</textarea></label>`
  showDialog(editing ? 'Karte bearbeiten' : 'Neue Karte', `
    <p class="subtitle">${escapeHTML(deck.name)} · ${countLabel(deck.cards.length)}</p>
    ${field('front', 'Vorderseite', 'Frage oder Begriff')}
    ${field('back', 'Rückseite', 'Antwort')}
    <div class="actions">
      ${editing ? '<button type="button" class="btn quiet" data-act="close">Abbrechen</button>' :
        '<button type="submit" class="btn secondary" value="more">Speichern &amp; weiter</button>'}
      <button type="submit" class="btn primary">Speichern</button>
    </div>`, (form, action) => {
    const front = form.get('front').trim()
    const back = form.get('back').trim()
    const cards = editing ? deck.cards.map(item => item.id === card.id ? { ...card, front, back } : item)
      : [newCard(front, back), ...deck.cards]
    if (!updateDeck({ ...deck, cards })) return
    if (!editing) {
      search = ''
      compartment = null
      if (filter.inf || filter.key) openDeck('karten', deck, selection())
    }
    render()
    if (action === 'more') cardForm(deckById(deck.id))
    else modal.close()
  })
}

function backButton() {
  return `<button data-act="topic" data-id="${currentTopic.id}" class="link back">${icon('back', 19)}<span dir="auto">${escapeHTML(currentTopic.name)}</span></button>`
}

function openDeck(page, deck, chosen = filter) {
  const { inf, key } = chosen
  const suffix = deck.id === 'es-verben' && (inf || key) ? `/${inf}/${key}` : ''
  navigate(page + '/' + deck.id + suffix)
}

function searchList(deck, cards) {
  const query = search.trim().toLowerCase()
  const matches = cards.filter(c => (compartment === null || compartment === c.box) &&
    (!query || c.front.toLowerCase().includes(query) || c.back.toLowerCase().includes(query)))
  $('#matches').innerHTML = `
    <p class="list-count">${countLabel(matches.length)}${compartment === null ? '' : compartment ? ' in Fach ' + compartment : ' im Vorrat'}</p>
    <ul class="card-list">${matches.slice(0, listLimit).map(card => `
      <li data-card="${card.id}">
        <button class="edit-card" data-act="edit-card" data-id="${deck.id}">
          <span dir="auto">${escapeHTML(card.front)}</span>
          <span dir="auto">${escapeHTML(card.back)}</span>
          <small>${card.box ? 'Fach ' + card.box + ' · ' + dayLabel(card.due) : card.due ? 'Wartende Wiederholung' : 'Vorrat'}</small>
        </button>
        ${iconButton('edit-card', 'edit', 'Karte bearbeiten', `data-id="${deck.id}"`)}
        ${iconButton('delete-card', 'trash', 'Karte löschen', `data-id="${deck.id}"`)}
      </li>`).join('')}</ul>
    ${matches.length > listLimit ? '<button class="btn secondary wide" data-act="more-cards">Weitere Karten anzeigen</button>' : ''}`
}

function manage(deck) {
  const cards = selectedCards(deck.cards, filter)
  const due = dueCards(cards)
  const name = escapeHTML(deck.name)
  document.title = deck.name + ' · ' + currentTopic.name + ' · Light'
  const button = (n, label, cls = '') => `<button class="${cls}" data-act="compartment" data-box="${n}"
    aria-pressed="${compartment === n}"><span>${label}</span><strong>${cards.filter(c => c.box === n).length.toLocaleString('de-DE')}</strong></button>`
  app.innerHTML = `
    <section class="manage ${deck.color}">
      ${backButton()}
      <div class="title-row">
        <h1 dir="auto">${name}</h1>
        <div class="actions">
          <button class="btn secondary" data-act="new-card" data-id="${deck.id}">${icon('plus',18)}Neue Karte</button>
          ${cards.length ? `<button class="btn primary" data-act="start" data-id="${deck.id}">
            ${due.length ? 'Lernen' : 'Lernplan'}${icon('arrow',18)}</button>` : ''}
        </div>
      </div>
      ${filterButton(deck, filter)}
      <div class="compartments">${intervals.map((_, i) => button(i + 1, 'Fach ' + (i + 1))).join('')}</div>
      <div class="reserve-row">
        ${button(0, 'Vorrat', 'reserve')}
        <button class="link" data-act="help">${icon('help',16)}Wie geht’s weiter?</button>
      </div>
      ${cards.length ? `
        <input type="search" class="search" aria-label="Karten durchsuchen" placeholder="Karten durchsuchen" value="${escapeHTML(search)}">
        <div id="matches"></div>` :
        deck.cards.length ? '<div class="empty">Keine Karten in dieser Auswahl.</div>' :
        '<div class="empty"><h2>Dein Kasten ist leer</h2><p>Füge die erste Karte hinzu, um loszulegen.</p></div>'}
    </section>`
  if (cards.length) {
    searchList(deck, cards)
    $('.search').oninput = e => {
      search = e.target.value
      listLimit = 36
      searchList(deck, cards)
    }
  }
}

function indicator(card, practice) {
  return `<div class="tag">
    <span class="steps" aria-hidden="true">${intervals.map((_, i) =>
      `<i class="${i + 1 === card.box ? 'active' : ''}"></i>`).join('')}</span>
    Fach ${card.box}${practice ? ' · Freies Üben' : ''}
  </div>`
}

function study(deck, practice) {
  if (!deck.cards.length) return manage(deck)
  const cards = selectedCards(deck.cards, filter)
  if (!cards.length) return manage(deck)
  if (!session) {
    const ids = round(cards, practice)
    session = { deckId: deck.id, practice, ids, results: [], revealed: false }
  }
  const { ids, results, revealed } = session
  const position = results.length
  const card = session.retry?.get(ids[position]) ?? cardById(deck, ids[position])
  const special = card && (spanishFace(card, revealed) || englishFace(deck, card, revealed))
  document.title = deck.name + ' · ' + currentTopic.name + ' · Light'
  app.innerHTML = `
    <section class="study ${deck.color}">
      <div class="study-nav">
        ${backButton()}
        <button data-act="manage" data-id="${deck.id}" class="link">${icon('cards', 17)}Karten</button>
      </div>
      <div class="study-title">
        <h1 dir="auto">${escapeHTML(deck.name)}</h1>
        ${card ? `<span>${position + 1} von ${ids.length}</span>` : ''}
      </div>
      ${filterButton(deck, filter)}
      ${card ? `
        <progress value="${position + 1}" max="${ids.length}" aria-label="Lernfortschritt"></progress>
        <div class="flashcard" aria-live="polite">
          ${indicator(card, practice)}
          ${special || `<div class="content">
            ${revealed ? `<p class="prompt" dir="auto">${escapeHTML(card.front)}</p>` : ''}
            <p class="face" dir="auto">${escapeHTML(revealed ? card.back : card.front)}</p>
          </div>`}
          ${!revealed ? '<button data-act="reveal" class="flip" aria-label="Karte umdrehen"></button>' : ''}
        </div>
        <div class="answers">
          ${revealed ? `
            <button class="btn wrong" data-act="wrong">${icon('close')}Nicht gewusst</button>
            <button class="btn correct" data-act="correct">${icon('check')}Gewusst</button>` :
            '<button class="btn primary" data-act="reveal">Antwort zeigen</button>'}
        </div>
        ${practice ? '<p class="muted center">Dein Lernplan bleibt beim Üben unverändert.</p>' : ''}
      ` : summary(deck)}
      ${position ? `<div class="help-row"><button data-act="undo" class="link">${icon('undo',17)}Letzte Antwort zurücknehmen</button></div>` : ''}
    </section>`
}

function summary(deck) {
  const { results, practice } = session
  const missed = results.filter(result => !result.known).length
  const cards = selectedCards(deck.cards, filter)
  const due = dueCards(cards)
  const next = cards.filter(c => c.box && c.due).map(c => c.due).sort()[0]
  const waiting = cards.some(c => !c.box)
  const available = deck.cards.filter(c => c.box <= 1 && c.due).length < capacity
  const extra = !due.length && available && cards.some(c => !c.box && !c.due)
  const active = cards.some(c => c.box > 0)
  const title = practice ? 'Übung beendet' : due.length ? 'Runde beendet' :
    !active && !available ? 'Fach 1 ist voll' : !active && extra ? 'Neue Karten im Vorrat' :
    filter.inf || filter.key ? 'Auswahl geschafft' : 'Für heute fertig'
  const note = due.length ? dueLabel(due) : waiting && !available ?
    'Erst die Karten in Fach 1 wiederholen. Danach rücken neue Karten nach.' :
    extra ? 'Morgen kommen neue Karten dazu.' : next ? 'Nächste Wiederholung · ' + dayLabel(next) : ''
  return `
    <div class="summary" role="status">
      <span class="done">${icon('check', 34)}</span>
      <h2>${title}</h2>
      ${results.length ? `<p>${results.length - missed} von ${results.length} gewusst</p>` : ''}
      <p>${note}</p>
    </div>
    <div class="answers">
      ${due.length ? `<button class="btn secondary" data-act="start" data-id="${deck.id}">Weiterlernen</button>` :
        extra ? `<button class="btn secondary" data-act="more-new" data-id="${deck.id}">Neue Karten holen</button>` :
        active ? `<button class="btn secondary" data-act="practice" data-id="${deck.id}">${missed ? 'Fehler üben' : 'Frei üben'}</button>` : ''}
      <button class="btn primary" data-act="topic" data-id="${deck.topicId}">Kästen${icon('arrow',18)}</button>
    </div>
    ${(missed && due.length || extra && active) ? `<button class="link wide" data-act="practice" data-id="${deck.id}">${missed ? 'Fehler üben' : 'Frei üben'}</button>` : ''}`
}

function refreshStudy() {
  currentDeck = planned(deckById(session.deckId))
  study(currentDeck, session.practice)
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function grade(known) {
  if (!session?.revealed) return
  const id = session.ids[session.results.length]
  const card = session.retry?.get(id) ?? cardById(currentDeck, id)
  const intake = currentDeck.intake
  if (!session.practice && !updateDeck(recordAnswer(currentDeck, card, known))) return
  session.results.push({ card, known, intake })
  session.revealed = false
  refreshStudy()
}

function undo() {
  const last = session?.results.at(-1)
  if (!last) return
  if (!session.practice && !updateDeck({
    ...currentDeck, intake: last.intake,
    cards: currentDeck.cards.map(item => item.id === last.card.id ? last.card : item),
  })) return
  session.results.pop()
  session.revealed = true
  refreshStudy()
}

function help() {
  showDialog('Das Leitner-Prinzip', `
    <p>Wähle ein Thema und einen Kasten. Auf jeder Karte siehst du oben das aktuelle Fach.</p>
    <p>In Fach 1 liegen höchstens ${capacity} Karten. Die übrigen warten im Vorrat. Wiederholungen haben Vorrang. Neue Karten beginnen mit den Grundlagen.</p>
    <p><strong>Gewusst</strong> – Die Karte rückt ein Fach weiter. In Fach 5 bleibt sie dort.</p>
    <p><strong>Nicht gewusst</strong> – Die Karte kommt zurück in Fach 1. Ist es voll, wartet sie auf einen freien Platz.</p>
    <div class="intervals">${intervals.map((days, index) =>
      `<div><span>Fach ${index + 1}</span><strong>${days} ${days === 1 ? 'Tag' : 'Tage'}</strong></div>`
    ).join('')}</div>
    <p>Pro Tag startest du mit bis zu ${capacity} neuen Karten je Kasten. Danach kannst du selbst weitere holen. Freies Üben ändert deinen Lernplan nicht.</p>
    <button class="btn primary wide" data-act="close" type="button">Verstanden</button>`)
}

function unusedExample(topic) {
  const list = children(topic.id)
  return topic.example && list.every(d => d.example && d.cards.every(c => c.due === null))
}

function removeTopics(ids) {
  return save({ ...data, topics: data.topics.filter(t => !ids.has(t.id)),
    decks: data.decks.filter(d => !ids.has(d.topicId)) })
}

function settings() {
  showDialog('Einstellungen', `
    <p>${temporary ? 'Speichern ist derzeit nicht möglich. Lade vor dem Schließen eine Sicherung herunter.' :
      'Deine eigenen Karten und dein Lernstand sind nur in diesem Browser gespeichert. Sichere sie, bevor du das Gerät wechselst oder Browserdaten löschst.'}</p>
    <div class="setting-list">
      <button type="button" data-act="export">${icon('download')}Sicherung herunterladen</button>
      <button type="button" data-act="import">${icon('upload')}Sicherung laden</button>
      <input id="backup" type="file" accept=".json,application/json" hidden>
      <button type="button" data-act="help">${icon('help')}Leitner-Prinzip</button>
      ${data.topics.some(unusedExample) ? `<button type="button" data-act="clear-examples">${icon('trash')}Unbenutzte Themen entfernen</button>` : ''}
    </div>`)
  $('#backup').onchange = async event => {
    const file = event.target.files[0]
    if (!file) return
    try {
      const restored = parseData(await file.text())
      const n = restored.decks.length
      confirmAction('Sicherung laden?', `Die Sicherung enthält ${n} ${n === 1 ? 'Kasten' : 'Kästen'}. Sie ersetzt alle aktuellen Kästen und Lernstände in diesem Browser.`,
        'Ersetzen', () => save(restored))
    } catch {
      modal.close()
      notify('Diese Datei ist keine gültige Light-Sicherung.')
    }
  }
}

function download() {
  const link = document.createElement('a')
  link.download = 'light-' + calendarDay() + '.json'
  link.href = URL.createObjectURL(new Blob([serialize(data)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

function navigate(path) {
  const hash = path ? '#' + path : ''
  if (location.hash !== hash) {
    history.pushState(null, '', location.pathname + location.search + hash)
  }
  changeScreen()
}

function changeScreen() {
  if (modal.open) modal.close()
  menu.hidePopover()
  session = null
  compartment = null
  search = ''
  listLimit = 36
  render()
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function render() {
  today = calendarDay()
  const [page, id, inf, key] = location.hash.slice(1).split('/')
  const deck = deckById(id)
  filter = deck?.id === 'es-verben' ? selection(inf, key) : selection()
  currentTopic = topicById(page === 'thema' ? id : deck?.topicId)
  currentDeck = deck && planned(deck)
  if (currentTopic && page === 'thema') return topicView(currentTopic)
  if (deck && page === 'karten') return manage(currentDeck)
  if (deck && ['lernen', 'ueben'].includes(page)) return study(currentDeck, page === 'ueben')
  home()
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-act]')
  if (!button) return
  const { act, id } = button.dataset
  const deck = deckById(id)
  const topic = topicById(id)
  const cardId = button.closest('[data-card]')?.dataset.card
  const card = cardId && cardById(deck, cardId)
  if (menu.contains(button)) menu.hidePopover()
  switch (act) {
    case 'home': navigate(''); break
    case 'topic': navigate('thema/' + id); break
    case 'theme': {
      const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = mode
      try { localStorage.setItem('light.theme', mode) } catch { /* Session only */ }
      setTheme()
      header.querySelector('[data-act="theme"]').focus({ preventScroll: true })
      break
    }
    case 'settings': settings(); break
    case 'help': help(); break
    case 'close': modal.close(); break
    case 'export': download(); break
    case 'import': $('#backup').click(); break
    case 'clear-examples':
      confirmAction('Beispiele entfernen?', 'Nur unbenutzte Beispielthemen werden gelöscht. Eigene, bearbeitete und bereits gelernte Themen bleiben erhalten.',
        'Entfernen', () => removeTopics(new Set(data.topics.filter(unusedExample).map(t => t.id))))
      break
    case 'menu': showMenu(button); break
    case 'new-topic': itemForm(true); break
    case 'edit-topic': itemForm(true, topic); break
    case 'delete-topic':
      confirmAction('Thema löschen?', `„${topic.name}“ und alle zugehörigen Kästen und Karten werden dauerhaft gelöscht.`, 'Löschen',
        () => removeTopics(new Set([id])))
      break
    case 'new-deck': itemForm(false, null, id); break
    case 'edit-deck': itemForm(false, deck); break
    case 'delete-deck':
      confirmAction('Kasten löschen?', `„${deck.name}“ und alle Karten darin werden dauerhaft gelöscht.`, 'Löschen',
        () => save({ ...data, decks: data.decks.filter(item => item.id !== id) }), 'thema/' + deck.topicId)
      break
    case 'manage': openDeck('karten', deck); break
    case 'compartment': {
      const box = Number(button.dataset.box)
      compartment = compartment === box ? null : box
      listLimit = 36
      render()
      break
    }
    case 'more-cards':
      listLimit += 36
      render()
      break
    case 'filter': {
      const managing = Boolean(app.querySelector('.manage'))
      filterDialog(showDialog, deck, filter, managing, chosen => {
        openDeck(managing ? 'karten' : 'lernen', deck, chosen)
      })
      break
    }
    case 'reference':
      referenceDialog(showDialog, cardById(deckById(session.deckId), session.ids[session.results.length]))
      break
    case 'new-card': cardForm(deck); break
    case 'edit-card': cardForm(deck, card); break
    case 'delete-card':
      showDialog('Karte löschen?', `
        <p>„${escapeHTML(card.front)}“ wird dauerhaft gelöscht.</p>
        <div class="actions">
          <button type="button" data-act="close" class="btn quiet">Abbrechen</button>
          <button type="submit" class="btn danger">Löschen</button>
        </div>`, () => {
        if (!updateDeck({ ...deck, cards: deck.cards.filter(item => item.id !== cardId) })) return
        modal.close()
        render()
      })
      break
    case 'start':
      if (deck.cards.length) openDeck('lernen', deck)
      else cardForm(deck)
      break
    case 'more-new':
      if (updateDeck({ ...deck, intake: undefined })) openDeck('lernen', deck)
      break
    case 'practice': {
      // A missed review may be waiting for a free slot. Keep its original
      // question and source compartment available for this voluntary replay.
      const missed = session?.results.filter(item => !item.known).map(item => item.card) ?? []
      openDeck('ueben', deck)
      if (missed.length) {
        session.retry = new Map(missed.map(c => [c.id, c]))
        session.ids = shuffledIds(missed)
        refreshStudy()
      }
      break
    }
    case 'reveal':
      session.revealed = true
      refreshStudy()
      break
    case 'correct': grade(true); break
    case 'wrong': grade(false); break
    case 'undo': undo(); break
  }
})

document.addEventListener('keydown', event => {
  if (!session || modal.open || menu.matches(':popover-open') ||
      event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
  if (event.key === 'Escape') return navigate('thema/' + currentTopic.id)
  if (event.key === 'ArrowLeft') return grade(false)
  if (event.key === 'ArrowRight') return grade(true)
  if (event.code === 'Space' && !session.revealed && !event.target.closest('a,button') &&
      session.results.length < session.ids.length) {
    event.preventDefault()
    session.revealed = true
    refreshStudy()
  }
})

window.addEventListener('hashchange', changeScreen)
window.addEventListener('storage', event => {
  if ((event.key === storageKey || event.key === null) && !temporary) {
    if (modal.open) {
      warn('Karten wurden in einem anderen Tab geändert. Lade die Seite neu, bevor du speicherst.')
      return
    }
    load()
    changeScreen()
  }
})

function checkDay() {
  if (calendarDay() !== today && !modal.open) {
    data = { ...data, decks: data.decks.map(d => prepareDeck(d)) }
    if (session && session.results.length === session.ids.length) session = null
    render()
  }
}
window.addEventListener('focus', checkDay)
setInterval(checkDay, 60_000)
setTheme()
load()
render()
