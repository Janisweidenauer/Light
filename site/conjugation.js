// The six slots are yo, tú, él/ella/usted, nosotros/as, vosotros/as, ellos/ellas/ustedes.
// Store the independent stems and principal parts. The shared patterns are below.
export const verbs = {
  ser: {
    meaning: 'sein (Identität, Herkunft)', example: 'Soy de Berlín.\nIch komme aus Berlin.',
    present: 'soy eres es somos sois son', past: 'fui fuiste fue fuimos fuisteis fueron',
    subj: 'sea seas sea seamos seáis sean', command: 'sé', participle: 'sido', gerund: 'siendo',
  },
  estar: {
    meaning: 'sein (Ort, Zustand)', example: 'Estamos en casa.\nWir sind zu Hause.',
    present: 'estoy estás está estamos estáis están', past: 'estuve estuviste estuvo estuvimos estuvisteis estuvieron',
    subj: 'esté estés esté estemos estéis estén', command: 'estate', participle: 'estado', gerund: 'estando',
  },
  tener: {
    meaning: 'haben, besitzen', example: 'Tengo dos hermanas.\nIch habe zwei Schwestern.',
    present: 'tengo tienes tiene tenemos tenéis tienen', past: 'tuve tuviste tuvo tuvimos tuvisteis tuvieron',
    subj: 'tenga tengas tenga tengamos tengáis tengan', future: 'tendr', command: 'ten', participle: 'tenido', gerund: 'teniendo',
  },
  ir: {
    meaning: 'gehen, fahren', example: 'Voy al colegio en bici.\nIch fahre mit dem Rad zur Schule.',
    present: 'voy vas va vamos vais van', past: 'fui fuiste fue fuimos fuisteis fueron',
    subj: 'vaya vayas vaya vayamos vayáis vayan', command: 've', participle: 'ido', gerund: 'yendo',
  },
  hacer: {
    meaning: 'machen, tun', example: 'Hago la cena.\nIch mache das Abendessen.',
    present: 'hago haces hace hacemos hacéis hacen', past: 'hice hiciste hizo hicimos hicisteis hicieron',
    subj: 'haga hagas haga hagamos hagáis hagan', future: 'har', command: 'haz', participle: 'hecho', gerund: 'haciendo',
  },
  haber: {
    meaning: 'haben (Hilfsverb), es gibt', example: 'Hay una mesa. He comido.\nEs gibt einen Tisch. Ich habe gegessen.',
    present: 'he has ha hemos habéis han', past: 'hube hubiste hubo hubimos hubisteis hubieron',
    subj: 'haya hayas haya hayamos hayáis hayan', future: 'habr', participle: 'habido', gerund: 'habiendo',
  },
  poder: {
    meaning: 'können, dürfen', example: '¿Puedes venir mañana?\nKannst du morgen kommen?',
    present: 'puedo puedes puede podemos podéis pueden', past: 'pude pudiste pudo pudimos pudisteis pudieron',
    subj: 'pueda puedas pueda podamos podáis puedan', future: 'podr', command: 'puede', participle: 'podido', gerund: 'pudiendo',
  },
  querer: {
    meaning: 'wollen, lieben', example: 'Quiero aprender español.\nIch möchte Spanisch lernen.',
    present: 'quiero quieres quiere queremos queréis quieren', past: 'quise quisiste quiso quisimos quisisteis quisieron',
    subj: 'quiera quieras quiera queramos queráis quieran', future: 'querr', command: 'quiere', participle: 'querido', gerund: 'queriendo',
  },
  decir: {
    meaning: 'sagen', example: 'Siempre digo la verdad.\nIch sage immer die Wahrheit.',
    present: 'digo dices dice decimos decís dicen', past: 'dije dijiste dijo dijimos dijisteis dijeron',
    subj: 'diga digas diga digamos digáis digan', future: 'dir', command: 'di', participle: 'dicho', gerund: 'diciendo',
  },
  dar: {
    meaning: 'geben', example: 'Te doy mi número.\nIch gebe dir meine Nummer.',
    present: 'doy das da damos dais dan', past: 'di diste dio dimos disteis dieron',
    subj: 'dé des dé demos deis den', command: 'da', participle: 'dado', gerund: 'dando',
  },
  ver: {
    meaning: 'sehen', example: 'Veo el mar.\nIch sehe das Meer.',
    present: 'veo ves ve vemos veis ven', past: 'vi viste vio vimos visteis vieron',
    subj: 'vea veas vea veamos veáis vean', command: 've', participle: 'visto', gerund: 'viendo',
  },
  saber: {
    meaning: 'wissen, etwas können', example: 'Sé nadar.\nIch kann schwimmen.',
    present: 'sé sabes sabe sabemos sabéis saben', past: 'supe supiste supo supimos supisteis supieron',
    subj: 'sepa sepas sepa sepamos sepáis sepan', future: 'sabr', command: 'sabe', participle: 'sabido', gerund: 'sabiendo',
  },
  venir: {
    meaning: 'kommen', example: 'Vengo del mercado.\nIch komme vom Markt.',
    present: 'vengo vienes viene venimos venís vienen', past: 'vine viniste vino vinimos vinisteis vinieron',
    subj: 'venga vengas venga vengamos vengáis vengan', future: 'vendr', command: 'ven', participle: 'venido', gerund: 'viniendo',
  },
  poner: {
    meaning: 'stellen, legen, setzen', example: 'Pongo la taza en la mesa.\nIch stelle die Tasse auf den Tisch.',
    present: 'pongo pones pone ponemos ponéis ponen', past: 'puse pusiste puso pusimos pusisteis pusieron',
    subj: 'ponga pongas ponga pongamos pongáis pongan', future: 'pondr', command: 'pon', participle: 'puesto', gerund: 'poniendo',
  },
  salir: {
    meaning: 'hinausgehen, ausgehen', example: 'Salgo a las ocho.\nIch gehe um acht los.',
    present: 'salgo sales sale salimos salís salen', past: 'salí saliste salió salimos salisteis salieron',
    subj: 'salga salgas salga salgamos salgáis salgan', future: 'saldr', command: 'sal', participle: 'salido', gerund: 'saliendo',
  },
  conocer: {
    meaning: 'kennen, kennenlernen', example: 'Conozco bien la ciudad.\nIch kenne die Stadt gut.',
    present: 'conozco conoces conoce conocemos conocéis conocen', past: 'conocí conociste conoció conocimos conocisteis conocieron',
    subj: 'conozca conozcas conozca conozcamos conozcáis conozcan', command: 'conoce', participle: 'conocido', gerund: 'conociendo',
  },
  volver: {
    meaning: 'zurückkehren', example: 'Volvemos el lunes.\nWir kommen am Montag zurück.',
    present: 'vuelvo vuelves vuelve volvemos volvéis vuelven', past: 'volví volviste volvió volvimos volvisteis volvieron',
    subj: 'vuelva vuelvas vuelva volvamos volváis vuelvan', command: 'vuelve', participle: 'vuelto', gerund: 'volviendo',
  },
  pensar: {
    meaning: 'denken, vorhaben', example: 'Pienso en ti.\nIch denke an dich.',
    present: 'pienso piensas piensa pensamos pensáis piensan', past: 'pensé pensaste pensó pensamos pensasteis pensaron',
    subj: 'piense pienses piense pensemos penséis piensen', command: 'piensa', participle: 'pensado', gerund: 'pensando',
  },
  seguir: {
    meaning: 'folgen, weitermachen', example: 'Sigo tus consejos.\nIch befolge deine Ratschläge.',
    present: 'sigo sigues sigue seguimos seguís siguen', past: 'seguí seguiste siguió seguimos seguisteis siguieron',
    subj: 'siga sigas siga sigamos sigáis sigan', command: 'sigue', participle: 'seguido', gerund: 'siguiendo',
  },
  sentir: {
    meaning: 'fühlen, empfinden', example: 'Siento el viento.\nIch spüre den Wind.',
    present: 'siento sientes siente sentimos sentís sienten', past: 'sentí sentiste sintió sentimos sentisteis sintieron',
    subj: 'sienta sientas sienta sintamos sintáis sientan', command: 'siente', participle: 'sentido', gerund: 'sintiendo',
  },
}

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
