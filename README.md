# Light

Eine minimalistische, deutschsprachige Karteikarten-App mit fünf Leitner-Fächern. Wähle auf der Startseite ein Thema, öffne einen Kasten und decke die erste Antwort auf. Über jeder Frage und jeder Antwort stehen die Fachnummer und eine Markierung für das aktuelle Fach.

**Neues Thema** legt einen eigenen Bereich an. Innerhalb des Themas öffnet **Neuer Kasten** den Dialog für einen Kasten. Über die drei Punkte kannst du ihn bearbeiten, einem anderen Thema zuordnen und Karten ergänzen. Unter **Karten** kannst du ein Fach oder den Vorrat antippen und die Karten durchsuchen. Ein zweiter Tipp hebt die Auswahl auf.

## Lernplan

Pro Kasten liegen höchstens zehn Karten gleichzeitig in Fach 1. Noch nicht begonnene Karten warten im Vorrat. Bei neuen Karten bestimmt die Reihenfolge im Inhalt den Einstieg. Bereits fällige Wiederholungen haben Vorrang. In einer Runde lernst du höchstens zehn Karten.

- **Gewusst** verschiebt die Karte ins nächste Fach. Fach 5 ist das höchste Fach.
- **Nicht gewusst** setzt die Karte auf Fach 1 zurück. Ist das Fach voll, weichen zuerst noch nicht begonnene Karten. Weitere Rückkehrer warten mit ihrem Termin im Vorrat, bis ein Platz frei wird.
- Pro lokalem Kalendertag startest du mit bis zu zehn neuen Karten je Kasten. **Neue Karten holen** lässt dich freiwillig weitermachen, sofern Plätze frei sind. Das Limit von zehn in Fach 1 bleibt bestehen.
- **Frei üben** und **Fehler üben** ändern keinen Lernstand. Mit **Letzte Antwort zurücknehmen** kannst du die letzte Bewertung rückgängig machen.

| Zielfach | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Nächste Wiederholung | 1 Tag | 2 Tage | 4 Tage | 8 Tage | 16 Tage |

Die Leertaste deckt die Antwort auf. Links bedeutet „Nicht gewusst“, rechts „Gewusst“. Escape führt zurück zum Thema.

## Englisch

**Englisch → Simple Past** enthält 100 unregelmäßige Verben. Die ersten zehn sind be, have, do, go, come, see, get, make, say und take. Die Vorderseite zeigt Grundform und deutsche Bedeutung. Nach dem Aufdecken siehst du die Vergangenheitsform, ein englisches Beispiel und die Übersetzung. Dazu kommen Hinweise etwa zu was und were oder zur Aussprache von read.

**Vokabeln** beginnt mit Alltagswörtern. **Regeln** enthält zwölf Karten zu Verwendung, Fragen, Verneinung und Schreibweisen im Simple Past.

Quellen zum Nachschlagen sind die [Verbformen im Cambridge Dictionary](https://dictionary.cambridge.org/grammar/british-grammar/table-of-irregular-verbs) und die Erklärungen des British Council zu [unregelmäßigen Verben](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/irregular-verbs) und zum [Simple Past](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple).

## Spanisch

- **Verben** beginnt mit der Bedeutung von ser, estar, tener, ir und hacer und ihren Formen für yo im Präsens. **Verb & Zeit wählen** legt einen Schwerpunkt fest. Er belegt nur freie Plätze oder Plätze noch nicht begonnener Karten. Nach dem Aufdecken zeigt **Konjugation ansehen** die ganze Tabelle.
- **Vokabeln** enthält die bisherigen 18 Alltagskarten.
- **Regeln** erklärt Zeiten und Modi auf 30 Karten mit Beispielen und Übersetzungen.

Die Auswahl umfasst **ser, estar, tener, ir, hacer, haber, poder, querer, decir, dar, ver, saber, venir, poner, salir, conocer, volver, pensar, seguir** und **sentir**. Die Formen verwenden tú und vosotros sowie usted und ustedes. Regionale Formen mit vos sind nicht enthalten.

| Bereich | Formen |
| --- | --- |
| Indicativo | Presente, Pretérito perfecto compuesto, Indefinido, Imperfecto, Pluscuamperfecto, Pretérito anterior, Futuro und Condicional (jeweils einfach und zusammengesetzt) |
| Subjuntivo | Presente, Pretérito perfecto, Imperfecto und Pluscuamperfecto (jeweils mit -ra und -se), Futuro simple und Futuro compuesto |
| Imperativo | Bejahte und verneinte Aufforderungen für fünf Personen, ohne das Hilfsverb haber |
| Grundformen | Infinitivo, Gerundio, Participio sowie Infinitivo compuesto und Gerundio compuesto |

Das Pretérito anterior und beide Futurformen des Subjuntivo kommen zuletzt.

Als Grundlage für die Auswahl und die Formen dienen die [Häufigkeitsliste des Centro Virtual Cervantes](https://cvc.cervantes.es/ensenanza/biblioteca_ele/carabela/pdf/58/58_111.pdf#page=3), die [Konjugationstabellen der Real Academia Española](https://www.rae.es/diccionario-estudiante/docs/conjugaciones-verbales.pdf), der [Eintrag zu haber](https://www.rae.es/dpd/haber) und die Tabellen von Larousse für [conocer](https://www.larousse.com/es/conjugacion/espanol/conocer/2157187), [pensar](https://www.larousse.com/es/conjugacion/espanol/pensar/2033411), [seguir](https://www.larousse.com/es/conjugacion/espanol/seguir/2166735) und [volver](https://www.larousse.com/es/conjugacion/espanol/volver/2113135).

## Eigene Daten und frühere Versionen

Light lädt die Lerninhalte und die Schrift DM Sans vom eigenen Host. Die App speichert eigene Karten, Bearbeitungen, Löschungen und Wiederholungstermine im jeweiligen Browser. Es gibt keine Anmeldung und keine Synchronisierung zwischen Geräten.

Beim ersten Start liest die App einen früheren Stand aus `light.decks.v1` und speichert das Ergebnis separat in `light.decks.v2`. Das gilt auch beim Import alter Sicherungen. Light erkennt frühere Themen an ihren Karten und Namen. Eigene Kästen ohne eindeutige Zuordnung landen unter **Eigene Kästen**. Dort kannst du unter **Kasten bearbeiten → Thema** die Zuordnung ändern.

Vor einem Geräte- oder Domainwechsel unter **Einstellungen → Sicherung herunterladen** eine JSON-Datei speichern. Sie enthält eigene Texte im Klartext und verweist bei unveränderten Standardkarten auf deren IDs. **Sicherung laden** ersetzt nach Bestätigung den lokalen Lernstand.

## Inhalte im Repository hinzufügen

Jeder Ordner unter `site/content/` steht für ein Thema. Die Datei `topic.json` legt das Thema fest. Jede weitere JSON-Datei in diesem Ordner erzeugt einen Kasten. Der Build liest die Ordner automatisch ein und erzeugt die Datei `site/lessons.json`. Nur die Quelldateien unter `site/content/` gehören ins Repository.

Für einen neuen Kasten „Reisen“ im Thema Englisch reicht beispielsweise eine Datei `site/content/englisch/reisen.json`.

```json
{
  "id": "en-reisen",
  "title": "Reisen",
  "version": 1,
  "order": 4,
  "icon": "globe",
  "color": "mint",
  "cards": [
    { "id": "en-reisen-train", "front": "der Zug", "back": "train" },
    { "id": "en-reisen-platform", "front": "der Bahnsteig", "back": "platform" }
  ]
}
```

Für ein neues Thema legst du einen weiteren Ordner an. Hier ist ein Beispiel für `site/content/franzoesisch/topic.json`.

```json
{ "id": "fr", "name": "Französisch", "color": "sky", "icon": "language", "order": 7 }
```

1. Wähle eindeutige, dauerhafte IDs für Themen, Kästen und Karten. Erlaubt sind 1 bis 64 Buchstaben des englischen Alphabets, Ziffern und Bindestriche. Behalte die IDs bei Korrekturen bei und verwende sie nie für andere Fragen.
2. Sortiere einfache Karten von häufig und leicht bis anspruchsvoll. `order` legt die Reihenfolge der Themen und Kästen fest. Erhöhe `version` bei Änderungen. Light ordnet den Lernstand anhand der IDs zu.
3. Ergänze weitere unregelmäßige englische Verben in `englisch/simple-past.json` mit Grundform, Bedeutung, Vergangenheitsform, Beispiel und Übersetzung. Für Spanisch erzeugt `site/conjugation.js` aus den Stammformen in `spanisch/verben.json` die Einzelkarten. Die Reihenfolge für die ersten Lektionen steht in `site/spanish.js`.
4. Führe `npm run build` aus. Die Tests prüfen unter anderem doppelte IDs, Konjugationen, die Übernahme älterer Sicherungen und das Fachlimit. Nach der Veröffentlichung erscheinen Ergänzungen beim erneuten Laden. Eigene Änderungen und gelöschte Karten bleiben erhalten.

Die verfügbaren Farben und Symbole stehen in `site/icons.js`. Die UI und das Lernsystem benötigen für normale neue Kästen keine Änderung.

## Lokal starten

Mit Node.js 22 oder neuer und npm im Projektverzeichnis ausführen.

```sh
npm ci
npm run dev
```

`npm test` prüft Lernplan, Datenformat, Konjugationen, Filter und die Übernahme älterer Sicherungen. `npm run build` kopiert die Schriftdateien samt Lizenz nach `site/fonts/` und führt die Tests aus. Mit `npx wrangler deploy --dry-run` lässt sich danach die Bereitstellung lokal prüfen.

## Cloudflare Workers Builds

Im [Cloudflare-Dashboard](https://dash.cloudflare.com/?to=/:account/workers-and-pages) unter **Workers & Pages → Create application → GitHub** das bestehende Repository **Janisweidenauer/Light** verbinden. Die App wird direkt aus dem Stammverzeichnis gebaut.

| Einstellung | Wert |
| --- | --- |
| Worker-Name | `light` |
| Produktionsbranch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |

**Save and Deploy** startet die erste Veröffentlichung. Danach baut Cloudflare bei Änderungen auf `main` erneut. Für Vorschauen die Builds für weitere Branches aktivieren. Der Worker liefert ausschließlich die statischen Dateien aus `site/` aus. Die Konfiguration in `wrangler.jsonc` benötigt keine Datenbank oder Laufzeit-Secrets.

[Dokumentation zu Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
