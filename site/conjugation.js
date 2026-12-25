import { packs } from './sources.js'

export const verbs = packs.get('es-verben').verbs

const persons = ['yo', 'tú', 'él / ella / usted', 'nosotros/as', 'vosotros/as', 'ellos / ellas / ustedes']
const commands = ['tú', 'usted', 'nosotros/as', 'vosotros/as', 'ustedes']
const compound = {
  perfect: 'present', pluperfect: 'imperfect', anterior: 'past',
  futurePerfect: 'future', conditionalPerfect: 'conditional',
  subjPerfect: 'subj', subjPluperfect: 'subjPast', subjFuturePerfect: 'subjFuture',
}

function inflect(stem, endings) {
  return endings.split(' ').map(ending => stem + ending)
}

function imperfect(inf) {
  if (inf === 'ir') return 'iba ibas iba íbamos ibais iban'.split(' ')
  if (inf === 'ser') return 'era eras era éramos erais eran'.split(' ')
  if (inf.endsWith('ar')) return inflect(inf.slice(0, -2), 'aba abas aba ábamos abais aban')
  return inflect(inf === 'ver' ? 've' : inf.slice(0, -2), 'ía ías ía íamos íais ían')
}

// The stem is the third-person plural of the preterite minus -ron. Only
// nosotros/as gets a written accent on the final vowel of that stem.
function pastSubjunctive(past, ending) {
  const stem = past.split(' ')[5].slice(0, -3)
  const stressed = stem.slice(0, -1) + ({ a: 'á', e: 'é' })[stem.at(-1)]
  return ['', 's', '', 'mos', 'is', 'n'].map((suffix, index) =>
    (index === 3 ? stressed : stem) + ending + suffix)
}

function simple(inf, key) {
  const verb = verbs[inf]
  switch (key) {
    case 'present': case 'past': case 'subj': return verb[key].split(' ')
    case 'imperfect': return imperfect(inf)
    case 'future': return inflect(verb.future ?? inf, 'é ás á emos éis án')
    case 'conditional': return inflect(verb.future ?? inf, 'ía ías ía íamos íais ían')
    case 'subjFuture': return pastSubjunctive(verb.past, 're')
    case 'subjPast': {
      const other = pastSubjunctive(verb.past, 'se')
      return pastSubjunctive(verb.past, 'ra').map((form, i) => form + ' / ' + other[i])
    }
    default: throw new Error('Unbekannte Verbform')
  }
}

function imperative(inf, negative) {
  if (inf === 'haber') return []
  const subj = simple(inf, 'subj')
  if (negative) return subj.slice(1).map(form => 'no ' + form)
  return [verbs[inf].command, subj[2], inf === 'ir' ? 'vamos / vayamos' : subj[3],
    inf.slice(0, -1) + 'd', subj[5]]
}

export function conjugate(inf, key) {
  const verb = verbs[inf]
  if (key === 'nonfinite') return [
    ['Infinitivo', inf], ['Gerundio', verb.gerund], ['Participio', verb.participle],
    ['Infinitivo compuesto', 'haber ' + verb.participle],
    ['Gerundio compuesto', 'habiendo ' + verb.participle],
  ]
  if (key === 'positive' || key === 'negative') {
    return imperative(inf, key === 'negative').map((form, i) => [commands[i], form])
  }
  if (Object.hasOwn(compound, key)) {
    const forms = simple('haber', compound[key]).map(aux =>
      aux.split(' / ').map(a => a + ' ' + verb.participle).join(' / '))
    // In the existential sense (es gibt) haber is impersonal even with plural nouns.
    if (inf === 'haber') return [['unpersönlich', forms[2]]]
    return forms.map((form, i) => [persons[i], form])
  }
  const rows = simple(inf, key).map((form, i) => [persons[i], form])
  if (inf === 'haber' && key === 'present') rows.push(['unpersönlich', 'hay'])
  return rows
}
