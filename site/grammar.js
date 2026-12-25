import { packs } from './sources.js'

const grammar = packs.get('es-regeln')
export const { forms, contrasts } = grammar
export const rare = new Set(grammar.rare)

export function formTitle(key) {
  const [mood, name] = forms[key]
  return key === 'nonfinite' ? name : mood + ' · ' + name
}

export function usageQuestion(key) {
  const [mood, name] = forms[key]
  if (key === 'nonfinite') return 'Welche Verbformen zählen zu den „formas no personales“?'
  if (mood === 'Imperativo') return 'Wann verwende ich den Imperativo ' + name.toLowerCase() + '?'
  return 'Wann verwende ich die Zeitform „' + name + ' de ' + mood.toLowerCase() + '“?'
}
