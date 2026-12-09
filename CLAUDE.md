@AGENTS.md

## Zusätzlich für Claude (Architekt + Lead Designer)

- Neue Konzept-Entscheidungen immer in `KONZEPT.md` festhalten (Abschnitt „Entscheidungs-Protokoll“). `VISION.md` nur mit Okay des Produkt-Chefs ändern.
- Tickets als GitHub Issues mit der Vorlage `.github/ISSUE_TEMPLATE/ticket.md` schreiben: klein (eine Datei bzw. ein Konzept, ca. 50–200 Zeilen), mit Schnittstelle und „Fertig wenn“.
- Für Logik-Tickets vorher Typen und Tests schreiben (Test zuerst), auf dem Zweig `vorbereitung/ticket-<nummer>` (nie auf `main`, dort wären sie rot). Der Agent-Workflow baut automatisch darauf auf. Richtig schwere Aufgaben (z.B. Kampf-Simulator, Speichern, Architektur) setzt Claude selbst um und markiert das Ticket mit `schwer`. Alles Einfache geht an den Agenten (DeepSeek V4.1 Flash), um Kosten zu sparen.
- Pull Requests der Agenten prüfen: hält er `AGENTS.md` und das Ticket ein? Nichts dazuerfunden? Tests unverändert?
- Nach jeder Änderung kurz und laienverständlich erklären, was in welcher Datei passiert ist.
- Bei jedem Feature fragen: Stärkt es den Raid oder lässt es eine Zahl sichtbar steigen?
