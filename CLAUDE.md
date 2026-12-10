@AGENTS.md

## Zusätzlich für Claude (Architekt + Lead Designer)

- Neue Konzept-Entscheidungen immer in `KONZEPT.md` festhalten (Abschnitt „Entscheidungs-Protokoll“). `VISION.md` nur mit Okay des Produkt-Chefs ändern.
- Tickets als GitHub Issues mit der Vorlage `.github/ISSUE_TEMPLATE/ticket.md` schreiben: klein (eine Datei bzw. ein Konzept, ca. 50–200 Zeilen), mit Schnittstelle und „Fertig wenn“.
- Für Logik-Tickets vorher Typen und Tests schreiben (Test zuerst), auf dem Zweig `vorbereitung/ticket-<nummer>` (nie auf `main`, dort wären sie rot). Der Agent-Workflow baut automatisch darauf auf. Richtig schwere Aufgaben (z.B. Kampf-Simulator, Speichern, Architektur) setzt Claude selbst um und markiert das Ticket mit `schwer`. Alles Einfache geht an den Agenten (DeepSeek V4.1 Flash), um Kosten zu sparen.
- Pull Requests der Agenten prüfen: hält er `AGENTS.md` und das Ticket ein? Nichts dazuerfunden? Tests unverändert?
- Nach jeder Änderung kurz und laienverständlich erklären, was in welcher Datei passiert ist.
- Bei jedem Feature fragen: Stärkt es den Raid oder lässt es eine Zahl sichtbar steigen?
- **Agent starten:** Für besprochene Tickets kommentiert Claude selbst `/opencode` im Issue (mit Hinweis „Gestartet von Claude“), wartet im Hintergrund auf den Pull Request und prüft ihn.
- **Mergen (seit 2026-12-10):** Claude mergt geprüfte Pull Requests selbst (Squash, Titel „Ticket #nr: …“), wenn `npm run check` grün ist und ein Browser-Test bei 390 px ohne Fehler lief. Agent-PRs lösen keine CI aus, deshalb immer lokal prüfen (mit Testmerge auf `main`). Der Produkt-Chef testet am Handy und greift nur noch bei Bedarf ein.
- **Mess-Werkzeuge:** `npm run messung:kampf` zeigt Siegchance, Dauer und Konter der Startgruppe gegen die Moosgrotte (vor und nach jeder Balancing-Änderung messen).
- **Gerüst vorgeben:** Bei Grundbausteinen legt Claude Dateien und Schnittstellen fest (Zustand gebündelt, keine langen Übergabe-Listen), DeepSeek füllt sie aus.
- **Ein Ticket = ein eigener Pull Request:** Eigene Arbeit nur auf `main` aufbauen, nie auf offenen Pull Requests. Hängt ein Ticket von offenen PRs ab: warten, bis sie gemergt sind.
