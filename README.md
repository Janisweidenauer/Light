# Light

Eine kleine deutschsprachige Karteikarten-App mit fünf Leitner-Fächern. Zum Lernen einen Kasten öffnen, die Antwort aufdecken und **Gewusst** oder **Nicht gewusst** wählen.

**Neuer Kasten** legt ein eigenes Thema an. Über die drei Punkte lassen sich Karten hinzufügen, bearbeiten und löschen. Unter **Karten verwalten** sieht man die Verteilung auf die Fächer. Die sechs Beispielkästen enthalten zusammen 82 Karten. Unbenutzte Beispiele lassen sich in den Einstellungen auf einmal entfernen.

## Lernplan

Neue Karten starten in Fach 1 und sind sofort fällig. Eine gewusste Karte rückt ein Fach weiter, höchstens bis Fach 5. Eine nicht gewusste Karte kommt zurück in Fach 1. Das Zielfach bestimmt den nächsten Termin nach lokalen Kalendertagen.

| Fach | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Abstand | 1 Tag | 2 Tage | 4 Tage | 8 Tage | 16 Tage |

Jede fällige Karte kommt pro Runde einmal vor. Überfällige Karten bleiben fällig. Am Ende kann man Fehler oder den ganzen Kasten frei üben, ohne den Lernplan zu verändern.

Mit der Leertaste lässt sich die Antwort aufdecken. Links bedeutet „Nicht gewusst“, rechts „Gewusst“. Escape führt zurück zur Übersicht.

## Eigene Daten

Karten und Lernstand liegen in `localStorage` im jeweiligen Browser. Light benötigt kein Konto und sendet keine Karten an einen Server. Die App lädt die Schrift DM Sans vom eigenen Host.

Vor einem Geräte- oder Domainwechsel oder dem Löschen von Website-Daten unter **Einstellungen → Sicherung herunterladen** eine JSON-Datei speichern. **Sicherung laden** ersetzt nach Bestätigung den gesamten lokalen Stand. Die Datei enthält die Karten im Klartext.

## Lokal starten

Mit Node.js 22 oder neuer und npm im Projektverzeichnis ausführen.

```sh
npm ci
npm run dev
```

`npm test` prüft Lernplan und Datenformat. `npm run build` kopiert die Schriftdateien samt Lizenz nach `site/fonts/` und führt die Tests aus. Mit `npx wrangler deploy --dry-run` lässt sich danach die Bereitstellung lokal prüfen.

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
