// Each note doubles as a review card and a short explanation in the reference table.
export const forms = {
  present: ['Indicativo', 'Presente',
    'Für Tatsachen, Gewohnheiten und Handlungen in der Gegenwart.',
    'Voy al parque cada día.', 'Ich gehe jeden Tag in den Park.'],
  perfect: ['Indicativo', 'Pretérito perfecto compuesto',
    'Für Vergangenes mit Bezug zur Gegenwart. In Spanien oft mit „hoy“. Präsens von haber + Partizip.',
    'Hoy he visto a Ana.', 'Heute habe ich Ana gesehen.'],
  past: ['Indicativo', 'Pretérito indefinido',
    'Für abgeschlossene Ereignisse in der Vergangenheit. Auch „pretérito perfecto simple“ genannt.',
    'Ayer hice una tarta.', 'Gestern habe ich einen Kuchen gebacken.'],
  imperfect: ['Indicativo', 'Pretérito imperfecto',
    'Für frühere Gewohnheiten, Beschreibungen und Hintergrundhandlungen.',
    'De niña iba a pie al colegio.', 'Als Kind ging ich zu Fuß zur Schule.'],
  pluperfect: ['Indicativo', 'Pretérito pluscuamperfecto',
    'Für etwas, das vor einem anderen vergangenen Ereignis geschah. Imperfecto von haber + Partizip.',
    'Cuando llegué, ya habían salido.', 'Als ich ankam, waren sie schon gegangen.'],
  future: ['Indicativo', 'Futuro simple',
    'Für Vorhersagen oder Vermutungen. Die Endungen kommen an den Futurstamm.',
    'Mañana tendremos tiempo.', 'Morgen werden wir Zeit haben.'],
  futurePerfect: ['Indicativo', 'Futuro compuesto',
    'Für etwas, das bis zu einem künftigen Zeitpunkt abgeschlossen sein wird. Futuro von haber + Partizip.',
    'Para el viernes ya habré vuelto.', 'Bis Freitag werde ich zurück sein.'],
  conditional: ['Indicativo', 'Condicional simple',
    'Für hypothetische Folgen, Wünsche und höfliche Bitten.',
    '¿Podrías abrir la ventana?', 'Könntest du das Fenster öffnen?'],
  conditionalPerfect: ['Indicativo', 'Condicional compuesto',
    'Für eine nicht eingetretene Folge in der Vergangenheit. Condicional von haber + Partizip.',
    'Con más tiempo habría ido contigo.', 'Mit mehr Zeit wäre ich mit dir gegangen.'],
  subj: ['Subjuntivo', 'Presente',
    'Für Wünsche, Zweifel oder Erwartungen mit Bezug zur Gegenwart oder Zukunft.',
    'Espero que vengas.', 'Ich hoffe, dass du kommst.'],
  subjPerfect: ['Subjuntivo', 'Pretérito perfecto',
    'Für eine bereits abgeschlossene Handlung nach einem Auslöser des Subjuntivo. Presente de subjuntivo von haber + Partizip.',
    'Me alegra que hayas venido.', 'Ich freue mich, dass du gekommen bist.'],
  subjPast: ['Subjuntivo', 'Pretérito imperfecto',
    'Für Wünsche in der Vergangenheit oder unwirkliche Bedingungen. Hier passen beide Formen auf -ra und -se.',
    'Si tuviera tiempo, iría contigo.', 'Wenn ich Zeit hätte, würde ich mitgehen.'],
  subjPluperfect: ['Subjuntivo', 'Pretérito pluscuamperfecto',
    'Für unwirkliche Bedingungen in der Vergangenheit. Hubiera oder hubiese in der passenden Person + Partizip.',
    'Si lo hubiera sabido, te habría llamado.', 'Hätte ich das gewusst, hätte ich dich angerufen.'],
  positive: ['Imperativo', 'Afirmativo',
    'Für direkte Aufforderungen. Für tú gibt es besondere Kurzformen wie „haz“, „ven“ und „di“.',
    '¡Ven aquí!', 'Komm her!'],
  negative: ['Imperativo', 'Negativo',
    'Für verneinte Aufforderungen. No + Presente de subjuntivo.',
    '¡No digas nada!', 'Sag nichts!'],
  nonfinite: ['Grundformen', 'Formas no personales',
    'Infinitiv, Gerundium und Partizip haben keine eigene Personalendung. Das Partizip bildet mit haber die zusammengesetzten Zeiten.',
    'Está haciendo pan. Ha hecho pan.', 'Er backt gerade Brot. Er hat Brot gebacken.'],
  anterior: ['Indicativo', 'Pretérito anterior',
    'Selten, vor allem literarisch. Für eine Handlung unmittelbar vor einer anderen vergangenen Handlung. Indefinido von haber + Partizip.',
    'En cuanto hubo dicho eso, se fue.', 'Kaum hatte sie das gesagt, ging sie.'],
  subjFuture: ['Subjuntivo', 'Futuro simple',
    'Selten. Heute vor allem in Rechtstexten und festen Wendungen für einen möglichen künftigen Fall.',
    'Sea lo que fuere, iremos.', 'Was auch immer es sein mag, wir werden gehen.'],
  subjFuturePerfect: ['Subjuntivo', 'Futuro compuesto',
    'Selten, vor allem in Rechtstexten. Für eine hypothetische, bereits abgeschlossene Handlung. Futuro de subjuntivo von haber + Partizip.',
    'Quien hubiere pagado quedará exento.', 'Wer bereits gezahlt hat, wird befreit.'],
}

export const rare = new Set(['anterior', 'subjFuture', 'subjFuturePerfect'])

export const contrasts = [
  ['Was drückt der Indicativo aus?', 'Der Sprecher stellt etwas als wirklich oder sicher dar.',
    'Sé que viene.', 'Ich weiß, dass sie kommt.'],
  ['Was drückt der Subjuntivo aus?', 'Er steht zum Beispiel nach Ausdrücken des Wünschens, Zweifelns oder Bewertens.',
    'Dudo que venga.', 'Ich bezweifle, dass sie kommt.'],
  ['Wozu dient der Imperativo?', 'Um jemanden zu etwas aufzufordern oder um etwas zu bitten.',
    'Dime tu nombre, por favor.', 'Sag mir bitte deinen Namen.'],
  ['Indefinido oder Imperfecto?', 'Imperfecto beschreibt den Hintergrund. Indefinido erzählt, was geschah.',
    'Hacía frío cuando salí.', 'Es war kalt, als ich hinausging.'],
  ['Ser oder estar?', 'Ser beschreibt hier eine Eigenschaft, estar einen Zustand. Der Unterschied kann die Bedeutung des Adjektivs ändern.',
    'Es aburrido. Está aburrido.', 'Er ist langweilig. Ihm ist langweilig.'],
  ['Ha oder hay?', 'Ha ist hier ein Hilfsverb. Hay bedeutet „es gibt“ und bleibt auch bei mehreren Dingen im Singular.',
    'Ha llegado un tren. Hay dos trenes.', 'Ein Zug ist angekommen. Es gibt zwei Züge.'],
  ['Saber oder conocer?', 'Saber steht für Wissen und Fertigkeiten. Conocer drückt Vertrautheit mit Personen, Orten oder Dingen aus.',
    'Sé cocinar. Conozco a Luis.', 'Ich kann kochen. Ich kenne Luis.'],
  ['Wie drückst du einen konkreten Plan aus?', 'Ir im Präsens + a + Infinitiv. Diese Konstruktion heißt auch Futuro próximo.',
    'Voy a estudiar esta noche.', 'Ich werde heute Abend lernen.'],
  ['Wie betonst du, was gerade passiert?', 'Estar in der passenden Person + Gerundio.',
    'Estamos haciendo la cena.', 'Wir machen gerade das Abendessen.'],
  ['Woran erkennst du, ob „fui“ zu ser oder ir gehört?', 'Die Formen im Indefinido sind gleich. Der Zusammenhang entscheidet.',
    'Fui profesor. Fui a Madrid.', 'Ich war Lehrer. Ich fuhr nach Madrid.'],
  ['Welcher Modus folgt auf „cuando“ bei einer noch ausstehenden Handlung?', 'Für die erwartete Zukunft steht hier der Subjuntivo.',
    'Te llamaré cuando llegue.', 'Ich rufe dich an, wenn ich ankomme.'],
]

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
