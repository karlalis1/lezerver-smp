# Le Zerver SMP – Website

Statische Seite für GitHub Pages. Alles Inhaltliche steht in `data.json`, das HTML musst du nicht anfassen.

## Announcement posten

1. `data.json` auf GitHub öffnen, Stift-Symbol (Bearbeiten).
2. Oben in `announcements` einen neuen Eintrag einfügen (neueste zuerst):

```json
{ "date": "2026-12-20", "title": "Start am Samstag", "text": "Wir starten um 18 Uhr." },
```

3. „Commit changes“. Nach ca. 1 Minute ist es live.

## Modpack hochladen

1. Im Repo auf **Releases → Draft a new release**, die Modpack-Datei (z. B. `.mrpack` oder `.zip`) anhängen, veröffentlichen.
2. Den Download-Link der Datei kopieren und in `data.json` bei `modpack.url` eintragen, `modpack.version` setzen.

## Sonstiges

- `ip`: Server-Adresse (leer = "Kommt zum Start", kein Zähler) (wird angezeigt und für den Live-Spielerzähler genutzt, über api.mcsrvstat.us, ca. 1–5 Min. verzögert).
- `bluemap`: Link zur Karte (leer = "Karte kommt zum Start"). Mit `https://` wird sie direkt eingebettet, mit `http://` nur verlinkt (Browser blocken http in https-Seiten).
- `signup`: Link zum Anmeldeformular.
