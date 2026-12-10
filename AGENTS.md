# Regeln für alle KI-Agenten (Server First 2)

Diese Datei gilt für **jedes** Modell, das an diesem Projekt arbeitet (Claude, DeepSeek über OpenCode, andere).
Lies sie vollständig, bevor du etwas änderst. Was das Spiel ist, steht in `VISION.md`, die Regeln und Inhalte in `KONZEPT.md`.

## Rollen

- **Produkt-Chef (Mensch):** entscheidet und testet am Handy. Geprüfte Pull Requests mergt Claude.
- **Architekt + Lead Designer (Claude):** pflegt `KONZEPT.md`, legt Schnittstellen, Typen und Tests fest, schreibt Tickets, prüft und mergt Pull Requests.
- **Entwickler (OpenCode-Agent):** setzt genau **ein** Ticket um und öffnet einen Pull Request.

## Arbeitsablauf für ein Ticket

1. Lies das Ticket (GitHub Issue) vollständig: Ziel, Dateien, Schnittstelle, „Fertig wenn“, „Nicht“.
2. Zweig und Pull Request legt der Workflow `.github/workflows/agent.yml` an. **Benutze keine git-Befehle.**
3. Ändere **nur die Dateien, die im Ticket stehen.** Brauchst du eine andere Datei, hör auf und schreib das als Frage in den Pull Request.
4. Vorhandene Tests sind die Abnahme. **Ändere oder lösche nie einen Test, um ihn grün zu bekommen.**
5. Führe vor dem Pull Request aus: `npm run check` (Typen, Lint, Tests, Dateigröße). Alles muss grün sein.
6. Schließe mit 3–5 einfachen deutschen Sätzen ab, was du gemacht hast. Dieser Text landet im Pull Request.
7. Ist etwas unklar, **erfinde nichts**: Schreib die Frage in den Pull Request und hör auf.

## Harte Regeln

- **Keine neuen Systeme, keine neuen Spielregeln.** Was nicht im Ticket oder in `KONZEPT.md` steht, wird nicht gebaut.
- **Zahlen und Texte stehen nur in `src/data/`**, nie in der Logik. Texte der Oberfläche kommen aus `src/data/texts.ts`.
- **Zufall nur über die Klasse `Random`** aus `src/core/`, nie `Math.random()`.
- **Die Logik (`src/core`, `src/systems`) importiert nie aus `src/ui` oder `src/scene`** und kennt kein `document` und kein `window`.
- **Strenges TypeScript:** kein `any`, kein `@ts-ignore`, kein `as unknown as`.
- **Keine Datei über 250 Zeilen.** Wird es mehr, gehört es in eine eigene Datei (vorher im Pull Request fragen).
- **Keine neuen Abhängigkeiten** (npm-Pakete) ohne ausdrückliche Erlaubnis im Ticket.
- **Keine Geheimnisse** (API-Schlüssel, Passwörter) im Repo. Das Repo ist öffentlich.
- Alte Spielstände müssen nicht weiter funktionieren: bei Änderungen am Speicherformat `SAVE_VERSION` erhöhen, kein Umrechnungs-Code.

## Code-Stil

Das Projekt ist ein Übungsprojekt. Der Code soll auch für Programmier-Einsteiger lesbar sein.

- **Eine Datei = ein Konzept** (`Hero.ts`, `LootSystem.ts`, …).
- **Deutsche Kommentare**, die jede Datei und jede öffentliche Funktion einfach erklären. Namen im Code auf Englisch.
- **Keine cleveren Tricks.** Lieber ausführlich und gut lesbar.
- Jede gespeicherte Klasse hat `toSaveData()` und `static fromSaveData()`.

## Aufbau

```
src/core/      Grundgerüst: Game (hält alles zusammen, endDay), Random, SaveManager
src/systems/   Regeln und Abläufe (Kampf, Beute, EP, Raid, Saison …), ohne UI
src/data/      Reine Inhalte: Zahlen, Klassen, Bosse, Dungeons, Texte
src/ui/        Svelte-Bildschirme und -Bauteile, ein Bildschirm pro Datei
src/scene/     PixiJS: die Kampf-Szene
tests/         Vitest-Tests
tools/         Mess-Werkzeuge fürs Balancing (z.B. Saison-Bot)
```

- Die Oberfläche ruft Methoden von `Game` auf und hört auf Ereignisse. Sie verändert den Spielzustand nie direkt.
- Es gibt keine Spieluhr: Alles, was Zeit braucht, passiert in `Game.endDay()`.

## Befehle

- `npm run dev`: startet das Spiel lokal
- `npm test`: Tests
- `npm run check`: alles, was die CI prüft (Typen, Lint, Tests, Dateigröße)
- `npm run build`: fertige Version in `dist/`
