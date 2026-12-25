# Light

Eine kleine deutschsprachige Karteikarten-App mit fünf Leitner-Fächern. Zum Lernen einen Kasten öffnen, die Antwort aufdecken und **Gewusst** oder **Nicht gewusst** wählen.

**Neuer Kasten** legt ein eigenes Thema an. Über die drei Punkte lassen sich Karten hinzufügen, bearbeiten und löschen. Unter **Karten verwalten** sieht man die Verteilung auf die Fächer. Unbenutzte Beispielkästen lassen sich in den Einstellungen auf einmal entfernen.

## Spanisch

Öffne **Spanisch** für eine gemischte Runde oder grenze mit **Lernstoff wählen** den Stoff ein. Der Filter ist auch über die drei Punkte am Kasten erreichbar.

- **Verben & Konjugationen** enthält 20 häufige unregelmäßige Verben. Für eine erste Runde wähle etwa **tener → Indicativo · Presente**. Jede Person hat ihren eigenen Lernstand. Nach dem Aufdecken zeigt **Konjugation ansehen** die übrigen Formen. Du kannst direkt in der Tabelle die Zeit oder den Modus wechseln.
- **Zeiten & Modi** enthält 30 Karten mit Erklärungen, spanischen Beispielen und deutscher Übersetzung. Dazu gehören die Unterschiede zwischen Indefinido und Imperfecto, ser und estar sowie ha und hay.
- **Wortschatz & eigene Karten** enthält die bisherigen 18 Alltagskarten und selbst angelegte Karten.

Die Auswahl umfasst **ser, estar, tener, ir, hacer, haber, poder, querer, decir, dar, ver, saber, venir, poner, salir, conocer, volver, pensar, seguir** und **sentir**. Die Formen verwenden tú und vosotros sowie usted und ustedes. Regionale Formen mit vos sind nicht enthalten.

| Bereich | Formen |
| --- | --- |
| Indicativo | Presente, Pretérito perfecto compuesto, Indefinido, Imperfecto, Pluscuamperfecto, Pretérito anterior, Futuro und Condicional (jeweils einfach und zusammengesetzt) |
| Subjuntivo | Presente, Pretérito perfecto, Imperfecto und Pluscuamperfecto (jeweils mit -ra und -se), Futuro simple und Futuro compuesto |
| Imperativo | Bejahte und verneinte Aufforderungen für fünf Personen, ohne das Hilfsverb haber |
| Grundformen | Infinitivo, Gerundio, Participio sowie Infinitivo compuesto und Gerundio compuesto |

Eine Spanischrunde umfasst bis zu zwölf Karten. Fällige Wiederholungen haben Vorrang. Bei neuen Karten kommen die häufigen Formen zuerst. Das Pretérito anterior und beide Futurformen des Subjuntivo sind als selten gekennzeichnet.

Als Grundlage für die Auswahl und die Formen dienen die [Häufigkeitsliste des Centro Virtual Cervantes](https://cvc.cervantes.es/ensenanza/biblioteca_ele/carabela/pdf/58/58_111.pdf#page=3), die [Konjugationstabellen der Real Academia Española](https://www.rae.es/diccionario-estudiante/docs/conjugaciones-verbales.pdf), der [Eintrag zu haber](https://www.rae.es/dpd/haber) und die Tabellen von Larousse für [conocer](https://www.larousse.com/es/conjugacion/espanol/conocer/2157187), [pensar](https://www.larousse.com/es/conjugacion/espanol/pensar/2033411), [seguir](https://www.larousse.com/es/conjugacion/espanol/seguir/2166735) und [volver](https://www.larousse.com/es/conjugacion/espanol/volver/2113135).

## Lernplan

Neue Karten starten in Fach 1 und sind sofort fällig. Eine gewusste Karte rückt ein Fach weiter, höchstens bis Fach 5. Eine nicht gewusste Karte kommt zurück in Fach 1. Das Zielfach bestimmt den nächsten Termin nach lokalen Kalendertagen.

| Fach | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Abstand | 1 Tag | 2 Tage | 4 Tage | 8 Tage | 16 Tage |

Eine Karte kommt pro Runde höchstens einmal vor. Überfällige Karten bleiben fällig. Am Ende kann man Fehler wiederholen oder frei üben, ohne den Lernplan zu verändern.

Mit der Leertaste lässt sich die Antwort aufdecken. Links bedeutet „Nicht gewusst“, rechts „Gewusst“. Escape führt zurück zur Übersicht.

## Eigene Daten

Karten und Lernstand liegen in `localStorage` im jeweiligen Browser. Light benötigt kein Konto und sendet keine Karten an einen Server. Die App lädt die Schrift DM Sans vom eigenen Host.

Beim ersten Öffnen oder Laden einer älteren Sicherung ergänzt Light den ursprünglichen Spanisch-Kasten einmalig. Wenn dieser nicht erkennbar ist, verwendet Light einen eindeutig mit „Spanisch“ benannten Kasten. Vorhandene Karten und Termine bleiben erhalten. Gelöschte Kästen werden nicht neu angelegt.

Vor einem Geräte- oder Domainwechsel oder dem Löschen von Website-Daten unter **Einstellungen → Sicherung herunterladen** eine JSON-Datei speichern. **Sicherung laden** ersetzt nach Bestätigung den gesamten lokalen Stand. Die Datei enthält die Karten im Klartext.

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
