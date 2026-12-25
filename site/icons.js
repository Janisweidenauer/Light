export const subjects = {
  cards: 'Karteikarten', language: 'Sprachen', globe: 'Globus', leaf: 'Pflanze',
  math: 'Mathematik', temple: 'Geschichte', chat: 'Gespräch', book: 'Buch',
  flask: 'Labor', music: 'Musik', code: 'Code', star: 'Stern',
}

export const colors = {
  sun: 'Gelb', sky: 'Blau', mint: 'Grün', lilac: 'Violett', peach: 'Orange', rose: 'Rosa',
}

const drawings = {
  plus: '<path d="M5 12h14M12 5v14"/>',
  arrow: '<path d="M4.5 12h15m-6.5-6.5 6.5 6.5-6.5 6.5"/>',
  back: '<path d="M19.5 12h-15m6.5-6.5L4.5 12l6.5 6.5"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="19" cy="12" r="1.65"/></g>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  undo: '<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v2"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.7 2.7 0 1 1 4.3 2.2c-1.1.8-1.6 1-1.6 2.3M12 17v.05"/>',
  moon: '<path d="M20.9 13.8A9.1 9.1 0 0 1 10.2 3.1a9.1 9.1 0 1 0 10.7 10.7Z"/>',
  sun: '<circle cx="12" cy="12" r="4.25"/><path d="M12 1.8v2M12 20.2v2M1.8 12h2M20.2 12h2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M19.2 4.8l-1.5 1.5M6.3 17.7l-1.5 1.5"/>',
  settings: '<path d="m9.5 3 .6-1h3.8l.6 1 .5 1.9 2 .9 2-.6 1 .3 1.9 3.3-.2 1.1-1.5 1.4v2l1.5 1.4.2 1.1-1.9 3.3-1 .3-2-.6-2 .9-.5 1.9-.6.7h-3.8l-.6-.7-.5-1.9-2-.9-2 .6-1-.3-1.9-3.3.2-1.1 1.5-1.4v-2L2.3 9.9l-.2-1.1L4 5.5l1-.3 2 .6 2-.9Z"/><circle cx="12" cy="12.2" r="3.3"/>',
  edit: '<path d="M4 16 16.5 3.5a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 1.5 1h9q1.5 0 1.5-1l1-14M10 10v7m4-7v7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3q0 1 1 1h14q1 0 1-1v-3"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 16v3q0 1 1 1h14q1 0 1-1v-3"/>',
  cards: '<rect x="3" y="8" width="18" height="13" rx="2.5"/><path d="M5 5h14M7.5 2h9"/>',
  language: '<path d="M2 5h12M8 2v3M5 8a17 17 0 0 0 5.5 6M12 5c-.7 5-5 10-9 12M11 21l5.5-13L22 21m-9-4h7"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
  leaf: '<path d="M12 21v-4C12 10 5 10 2 10c0 3 1.3 8 10 8M12 17v-6c0-6 5-8 10-8 0 5-1.7 10-10 10M5 21h14"/>',
  math: '<path d="M2 11h3l3.5 9 4-16h10m-9 7 7 8m0-8-7 8"/>',
  temple: '<path d="M2 8l10-5.5L22 8H2Zm1.8 10.5h16.4M2 21.5h20M5 11v5m4.7-5v5m4.6-5v5m4.7-5v5"/>',
  chat: '<path d="M6 16 2.5 18l.9-4A7.5 7.5 0 0 1 10 2.5a7.5 7.5 0 0 1 0 15q-2.2 0-4-1.5Z"/><path d="M17.5 9a6.4 6.4 0 0 1 3.5 9l.8 3.5-3.5-1a6.4 6.4 0 0 1-8-3M7 8.5h6M7 12h3"/>',
  book: '<path d="M12 6c-3-2-6-2.5-10-2v15q5-1 10 2 5-3 10-2V4c-4-.5-7 0-10 2v15"/>',
  flask: '<path d="M8 3h8m-6 0v7L3.5 20q0 1 1.5 1h14q1.5 0 1.5-1L14 10V3M7 15h10"/>',
  music: '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  code: '<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14.5 3l-5 18"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z"/>',
}

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">${drawings[name]}</svg>`
}
