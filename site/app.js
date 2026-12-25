import { calendarDay, dueCards, intervals, newCard, review, shuffledIds } from './leitner.js'
import { colors, icon, subjects } from './icons.js'
import { starterDecks } from './examples.js'
import { maxName, maxSide, parseData, storageKey } from './data.js'
import { addSpanishCards, selectedCards, selection, spanishRound, roundSize } from './spanish.js'
import { filterButton, filterDialog, spanishFace, spanishStatus, referenceDialog } from './spanish-ui.js'

const $ = selector => document.querySelector(selector)
const app = $('#app')
const modal = $('#modal')
const menu = $('#menu')
const header = $('#header')
const notice = $('#notice')
const warning = $('#warning')
const systemDark = matchMedia('(prefers-color-scheme: dark)')

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])
const countLabel = n => n === 1 ? '1 Karte' : n.toLocaleString('de-DE') + ' Karten'
const deckById = id => data.decks.find(deck => deck.id === id)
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

function load() {
  try {
    saved = localStorage.getItem(storageKey)
    if (saved !== null) {
      data = parseData(saved)
      const decks = addSpanishCards(data.decks)
      if (decks !== data.decks && !save(decks)) warn('Die neuen Spanischkarten konnten nicht gespeichert werden. Deine bisherigen Karten sind unverändert.')
      return
    }
    data = { version: 1, decks: starterDecks() }
    saved = JSON.stringify(data)
    localStorage.setItem(storageKey, saved)
  } catch {
    temporary = true
    if (!data && saved !== null) {
      warn('Karten konnten nicht gelesen werden. Der bisherige Speicher bleibt unverändert. Änderungen gelten nur bis zum Neuladen.')
      data = { version: 1, decks: [] }
    } else {
      warn('Speichern ist nicht möglich. Sichere deine Karten in den Einstellungen, bevor du diese Seite schließt oder neu lädst.')
      data ??= { version: 1, decks: starterDecks() }
    }
  }
}

function save(decks) {
  const next = { version: 1, decks }
  if (!temporary) {
    try {
      if (localStorage.getItem(storageKey) !== saved) {
        notify('In einem anderen Tab gab es Änderungen. Bitte lade die Seite neu.')
        return false
      }
      const raw = JSON.stringify(next)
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
  return save(data.decks.map(item => item.id === deck.id ? { ...deck, example: false } : item))
}

function setTheme() {
  const selected = document.documentElement.dataset.theme
  const dark = selected ? selected === 'dark' : systemDark.matches
  document.documentElement.dataset.mode = dark ? 'dark' : 'light'
  $('meta[name="theme-color"]').content = dark ? '#191a1c' : '#faf9f6'
  header.innerHTML = `
    <a class="brand" href="#" aria-label="Light – Karteikästen"><img src="./light.svg" alt="" width="34" height="34">Light</a>
    <div class="tools">
      ${iconButton('theme', dark ? 'sun' : 'moon', dark ? 'Heller Modus' : 'Dunkler Modus')}
      ${iconButton('settings', 'settings', 'Einstellungen')}
    </div>`
}
systemDark.addEventListener('change', setTheme)

function deckTile(deck) {
  const count = deck.cards.length
  const eligible = dueCards(deck.cards, today)
  const due = eligible.length
  const label = count === 0 ? 'Karte hinzufügen' :
    !due ? 'Heute fertig' : due === count && eligible.every(card => card.due === null) ? countLabel(count) :
    deck.spanishVersion ? spanishStatus(eligible) : `${due} von ${count} fällig`
  const action = count === 0 ? 'Karte hinzufügen' : due ? 'Lernen' : 'Öffnen'
  const name = escapeHTML(deck.name)
  return `
    <article class="deck ${deck.color}">
      <button class="open-deck" data-act="start" data-id="${deck.id}" aria-label="${name} – ${action}, ${label}">
        <span class="pocket-back"></span>
        ${count ? '<span class="paper paper-1"></span><span class="paper paper-2"></span><span class="paper paper-3"></span>' : ''}
        <span class="pocket">
          <span class="subject">${icon(deck.icon, 34)}</span>
          <span class="deck-info">
            <span class="deck-name" dir="auto">${name}</span>
            <span class="deck-meta">${count && !due ? icon('check', 16) : ''}${label}</span>
          </span>
          <span class="start-arrow">${icon(count ? 'arrow' : 'plus', 21)}</span>
        </span>
      </button>
      ${iconButton('menu', 'more', 'Optionen für ' + deck.name, `data-id="${deck.id}" aria-haspopup="true" aria-expanded="false"`)}
    </article>`
}

function home() {
  document.title = 'Light · Karteikästen'
  app.innerHTML = `
    <div class="title-row">
      <h1>Karteikästen</h1>
      <button class="btn primary" data-act="new-deck">${icon('plus', 19)}Neuer Kasten</button>
    </div>
    ${data.decks.length
      ? `<div class="grid">${data.decks.map(deckTile).join('')}</div>`
      : `<div class="empty">${icon('cards', 40)}<h2>Noch keine Karteikästen</h2>
          <p>Lege für dein erstes Thema einen Kasten an.</p></div>`}
    <div class="help-row"><button data-act="help" class="link">${icon('help', 17)}Wie funktioniert Leitner?</button></div>`
}

let menuOpener
function showMenu(button) {
  const deck = deckById(button.dataset.id)
  menuOpener = button
  button.setAttribute('aria-expanded', 'true')
  menu.innerHTML = [
    ['new-card', 'plus', 'Karte hinzufügen'],
    ...(deck.spanishVersion ? [['filter', 'language', 'Lernstoff wählen']] : []),
    ['manage', 'cards', 'Karten verwalten'],
    ['edit-deck', 'edit', 'Kasten bearbeiten'],
    ['delete-deck', 'trash', 'Kasten löschen'],
  ].map(([act, symbol, label]) => `<button data-act="${act}" data-id="${deck.id}">${icon(symbol, 18)}${label}</button>`).join('')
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

function confirmAction(title, text, label, action) {
  showDialog(title, `
    <p>${escapeHTML(text)}</p>
    <div class="actions">
      <button type="button" class="btn quiet" data-act="close">Abbrechen</button>
      <button type="submit" class="btn danger">${label}</button>
    </div>`, () => {
    if (action()) {
      modal.close()
      session = null
      navigate('')
    }
  })
}

function deckForm(deck) {
  const options = (field, choices, selected) => Object.entries(choices).map(([value, name]) =>
    `<label class="choice ${field === 'color' ? value : ''}" title="${name}">
      <input type="radio" name="${field}" aria-label="${name}" value="${value}" ${value === selected ? 'checked' : ''}>
      <span>${icon(field === 'color' ? 'check' : value, 22)}</span></label>`
  ).join('')
  showDialog(deck ? 'Kasten bearbeiten' : 'Neuer Kasten', `
    <label>Name<input name="name" type="text" placeholder="z. B. Französisch" required maxlength="${maxName}"
      value="${escapeHTML(deck?.name ?? '')}" autocomplete="off" autofocus></label>
    <fieldset><legend>Farbe</legend><div class="choices colors">${options('color', colors, deck?.color ?? 'sun')}</div></fieldset>
    <fieldset><legend>Symbol</legend><div class="choices">${options('icon', subjects, deck?.icon ?? 'cards')}</div></fieldset>
    <button class="btn primary wide" type="submit">${deck ? 'Speichern' : 'Kasten erstellen'}</button>`, form => {
    const values = { name: form.get('name').trim(), icon: form.get('icon'), color: form.get('color') }
    if (deck) {
      if (!updateDeck({ ...deck, ...values })) return
      modal.close()
      render()
    } else {
      const item = { id: crypto.randomUUID(), ...values, cards: [] }
      if (!save([item, ...data.decks])) return
      modal.close()
      navigate('karten/' + item.id)
      cardForm(item)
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
      : deck.spanishVersion ? [newCard(front, back), ...deck.cards] : [...deck.cards, newCard(front, back)]
    if (!updateDeck({ ...deck, cards })) return
    if (!editing && deck.spanishVersion && ['verbs', 'grammar'].includes(filter.section)) {
      openDeck('karten', deck, selection('words'))
    } else render()
    if (action === 'more') cardForm(deckById(deck.id))
    else modal.close()
  })
}

function backButton() {
  return `<button data-act="home" class="link back">${icon('back', 19)}Karteikästen</button>`
}

function openDeck(page, deck, chosen = filter) {
  const { section, inf, key } = chosen
  const suffix = deck.spanishVersion && section !== 'all' ? `/${section}/${inf}/${key}` : ''
  navigate(page + '/' + deck.id + suffix)
}

function manage(deck) {
  const cards = selectedCards(deck.cards, filter)
  const eligible = dueCards(cards)
  const due = eligible.length
  const name = escapeHTML(deck.name)
  document.title = deck.name + ' · Light'
  app.innerHTML = `
    <section class="manage ${deck.color}">
      ${backButton()}
      <div class="title-row">
        <h1 dir="auto">${name}</h1>
        <div class="actions">
          <button class="btn secondary" data-act="new-card" data-id="${deck.id}">${icon('plus',18)}Neue Karte</button>
          ${cards.length ? `<button class="btn primary" data-act="${due ? 'start' : 'practice'}" data-id="${deck.id}">
            ${due ? 'Lernen' : deck.spanishVersion ? 'Frei üben' : 'Alle üben'}${icon('arrow',18)}</button>` : ''}
        </div>
      </div>
      ${filterButton(deck, filter)}
      <div class="compartments">${intervals.map((_, index) =>
        `<div><span>Fach ${index + 1}</span><strong>${cards.filter(card => card.box === index + 1).length}</strong></div>`
      ).join('')}</div>
      ${cards.length ? `
        <p class="list-count">${countLabel(cards.length)} · ${deck.spanishVersion && due ? spanishStatus(eligible) : due + ' fällig'}</p>
        <ul class="card-list">${cards.slice(0, listLimit).map(card => `
          <li data-card="${card.id}">
            <button class="edit-card" data-act="edit-card" data-id="${deck.id}">
              <span dir="auto">${escapeHTML(card.front)}</span>
              <span dir="auto">${escapeHTML(card.back)}</span>
              <small>Fach ${card.box} · ${dayLabel(card.due)}</small>
            </button>
            ${iconButton('edit-card', 'edit', 'Karte bearbeiten', `data-id="${deck.id}"`)}
            ${iconButton('delete-card', 'trash', 'Karte löschen', `data-id="${deck.id}"`)}
          </li>`).join('')}</ul>
        ${cards.length > listLimit ? '<button class="btn secondary wide" data-act="more-cards">Weitere Karten anzeigen</button>' : ''}` :
        deck.cards.length ? '<div class="empty">Keine Karten in dieser Auswahl.</div>' :
        '<div class="empty"><h2>Dein Kasten ist leer</h2><p>Füge die erste Karte hinzu, um loszulegen.</p></div>'}
    </section>`
}

function study(deck, practice) {
  if (!deck.cards.length) return manage(deck)
  if (!session || session.deckId !== deck.id || session.practice !== practice) {
    const cards = selectedCards(deck.cards, filter)
    if (!cards.length) return manage(deck)
    const ids = deck.spanishVersion ? spanishRound(cards, practice) : shuffledIds(practice ? cards : dueCards(cards))
    session = { deckId: deck.id, practice, ids, results: [], revealed: false }
  }
  const { ids, results, revealed } = session
  const position = results.length
  const card = cardById(deck, ids[position])
  const special = deck.spanishVersion && card && spanishFace(card, revealed)
  document.title = deck.name + ' · Light'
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
          <div class="tag">${practice ? 'Freies Üben' : 'Fach ' + card.box}</div>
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
  const eligible = dueCards(cards)
  const due = eligible.length
  const next = cards.map(card => card.due).sort()[0]
  const nextText = !due ? `Nächste Wiederholung · ${dayLabel(next)}` :
    deck.spanishVersion ? spanishStatus(eligible) : `${due} fällig`
  const title = practice ? 'Übung beendet' : due ? 'Runde beendet' :
    filter.section === 'all' ? 'Für heute fertig' : 'Auswahl geschafft'
  return `
    <div class="summary" role="status">
      <span class="done">${icon('check', 34)}</span>
      <h2>${title}</h2>
      ${results.length ? `<p>${results.length - missed} von ${results.length} gewusst</p>` : ''}
      <p>${nextText}</p>
    </div>
    <div class="answers">
      ${due ? `<button class="btn secondary" data-act="start" data-id="${deck.id}">Weiterlernen</button>`
        : `<button class="btn secondary" data-act="practice" data-id="${deck.id}">${missed ? 'Fehler üben' : deck.spanishVersion && cards.length > roundSize ? 'Frei üben' : 'Alle üben'}</button>`}
      <button class="btn primary" data-act="home">Karteikästen${icon('arrow',18)}</button>
    </div>
    ${missed && due ? `<button class="link wide" data-act="practice" data-id="${deck.id}">Fehler üben</button>` : ''}`
}

function refreshStudy() {
  study(deckById(session.deckId), session.practice)
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function grade(known) {
  if (!session?.revealed) return
  const deck = deckById(session.deckId)
  const card = cardById(deck, session.ids[session.results.length])
  if (!session.practice) {
    const updated = review(card, known)
    if (!updateDeck({ ...deck, cards: deck.cards.map(item => item === card ? updated : item) })) return
  }
  session.results.push({ card, known })
  session.revealed = false
  refreshStudy()
}

function undo() {
  const last = session?.results.at(-1)
  if (!last) return
  const deck = deckById(session.deckId)
  if (!session.practice && !updateDeck({
    ...deck, cards: deck.cards.map(item => item.id === last.card.id ? last.card : item),
  })) return
  session.results.pop()
  session.revealed = true
  refreshStudy()
}

function help() {
  showDialog('Das Leitner-Prinzip', `
    <p>Öffne einen Kasten und versuche, die Frage zu beantworten. Zeige die Lösung an und entscheide, ob du sie gewusst hast.</p>
    <p><strong>Gewusst</strong> – Die Karte rückt ein Fach weiter. In Fach 5 bleibt sie dort.</p>
    <p><strong>Nicht gewusst</strong> – Die Karte kommt zurück in Fach 1 und ist morgen wieder dran.</p>
    <div class="intervals">${intervals.map((days, index) =>
      `<div><span>Fach ${index + 1}</span><strong>${days} ${days === 1 ? 'Tag' : 'Tage'}</strong></div>`
    ).join('')}</div>
    <p>Neue Karten sind sofort fällig. Beim freien Üben bleibt der Lernplan unverändert.</p>
    <button class="btn primary wide" data-act="close" type="button">Verstanden</button>`)
}

const unusedExample = deck => deck.example && deck.cards.every(card => card.due === null)

function settings() {
  showDialog('Einstellungen', `
    <p>${temporary ? 'Speichern ist derzeit nicht möglich. Lade vor dem Schließen eine Sicherung herunter.' :
      'Deine Karten und dein Lernstand sind nur in diesem Browser gespeichert. Sichere sie, bevor du das Gerät wechselst oder Browserdaten löschst.'}</p>
    <div class="setting-list">
      <button type="button" data-act="export">${icon('download')}Sicherung herunterladen</button>
      <button type="button" data-act="import">${icon('upload')}Sicherung laden</button>
      <input id="backup" type="file" accept=".json,application/json" hidden>
      <button type="button" data-act="help">${icon('help')}Leitner-Prinzip</button>
      ${data.decks.some(unusedExample) ? `<button type="button" data-act="clear-examples">${icon('trash')}Unbenutzte Beispiele entfernen</button>` : ''}
    </div>`)
  $('#backup').onchange = async event => {
    const file = event.target.files[0]
    if (!file) return
    try {
      const restored = parseData(await file.text())
      const n = restored.decks.length
      confirmAction('Sicherung laden?', `Die Sicherung enthält ${n} ${n === 1 ? 'Kasten' : 'Kästen'}. Sie ersetzt alle aktuellen Kästen und Lernstände in diesem Browser.`,
        'Ersetzen', () => save(addSpanishCards(restored.decks)))
    } catch {
      modal.close()
      notify('Diese Datei ist keine gültige Light-Sicherung.')
    }
  }
}

function download() {
  const link = document.createElement('a')
  link.download = 'light-' + calendarDay() + '.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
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
  listLimit = 36
  render()
  app.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function render() {
  today = calendarDay()
  const [page, id, section, inf, key] = location.hash.slice(1).split('/')
  const deck = deckById(id)
  filter = deck?.spanishVersion ? selection(section, inf, key) : selection()
  if (deck && page === 'karten') return manage(deck)
  if (deck && ['lernen', 'ueben'].includes(page)) return study(deck, page === 'ueben')
  home()
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-act]')
  if (!button) return
  const { act, id } = button.dataset
  const deck = deckById(id)
  const cardId = button.closest('[data-card]')?.dataset.card
  const card = cardId && cardById(deck, cardId)
  if (menu.contains(button)) menu.hidePopover()
  switch (act) {
    case 'home': navigate(''); break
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
      confirmAction('Beispiele entfernen?', 'Nur unbenutzte Beispielkästen werden gelöscht. Eigene, bearbeitete und bereits gelernte Kästen bleiben erhalten.',
        'Entfernen', () => save(data.decks.filter(deck => !unusedExample(deck))))
      break
    case 'menu': showMenu(button); break
    case 'new-deck': deckForm(); break
    case 'edit-deck': deckForm(deck); break
    case 'delete-deck':
      confirmAction('Kasten löschen?', `„${deck.name}“ und alle Karten darin werden dauerhaft gelöscht.`, 'Löschen',
        () => save(data.decks.filter(item => item.id !== id)))
      break
    case 'manage': openDeck('karten', deck); break
    case 'more-cards':
      listLimit += 36
      render()
      break
    case 'filter': {
      const managing = Boolean(app.querySelector('.manage'))
      filterDialog(showDialog, deck, filter, managing, (chosen, free) => {
        openDeck(managing ? 'karten' : free ? 'ueben' : 'lernen', deck, chosen)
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
    case 'practice': {
      const missed = session?.results.filter(item => !item.known).map(item => item.card) ?? []
      openDeck('ueben', deck)
      if (missed.length) {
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
  if (event.key === 'Escape') return navigate('')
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
    if (session && session.results.length === session.ids.length) session = null
    render()
  }
}
window.addEventListener('focus', checkDay)
setInterval(checkDay, 60_000)
setTheme()
load()
render()
