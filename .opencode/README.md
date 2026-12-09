# Entwickler-Agent einrichten und benutzen (alles am Handy)

Der Agent läuft auf GitHub (GitHub Actions), nicht auf deinem Rechner. Du steuerst ihn mit Kommentaren in Tickets.
Er nutzt DeepSeek über OpenRouter. Der Workflow steht in `.github/workflows/agent.yml`.

## Einmalig einrichten

Am besten im **Handy-Browser** (Chrome oder Safari), nicht in der GitHub-App: Die Einstellungen eines Repos gibt es nur auf der Webseite.
Tipp: Im Browser-Menü „Desktop-Version“ anhaken, dann sind alle Knöpfe sichtbar.

### 1. OpenRouter-Schlüssel anlegen
1. Auf openrouter.ai ein Konto anlegen und Guthaben aufladen (z.B. 20 €).
2. Unter **Keys** einen neuen Schlüssel erstellen. Dabei ein **Credit Limit** setzen (z.B. 20). Mehr kann dieser Schlüssel dann nie verbrauchen.
3. Den Schlüssel kopieren. Er wird nur einmal angezeigt. **Nirgendwo anders einfügen** als in Schritt 2.

### 2. Schlüssel als Secret bei GitHub speichern
1. github.com/salsaheaven/Server-First-2 öffnen → **Settings** (Zahnrad-Reiter oben, evtl. nach rechts wischen).
2. Links (bzw. im Menü) **Secrets and variables** → **Actions**.
3. **New repository secret**: Name `OPENROUTER_API_KEY`, Wert = der Schlüssel → **Add secret**.

### 3. GitHub Actions erlauben, Pull Requests zu öffnen
1. **Settings** → **Actions** → **General**.
2. Ganz unten bei **Workflow permissions**: Haken bei **„Allow GitHub Actions to create and approve pull requests“** → **Save**.

## Ein Ticket umsetzen lassen (GitHub-App oder Browser)

1. Das Ticket (Issue) öffnen, das Claude angelegt hat.
2. Kommentieren: `/opencode`
   (Optional mit Hinweis dahinter, z.B. `/opencode achte auf die Kommentare`.)
3. Nach wenigen Sekunden antwortet der Agent im Ticket mit „legt los“ und einem Link zum Fortschritt.
4. Nach einigen Minuten kommt „Fertig“ mit dem Link zum Pull Request. Darin steht, ob `npm run check` grün ist.
5. Claude prüft den Pull Request. Danach mergst du ihn (Knopf **Squash and merge**).

**Wichtig:**
- Nur Kommentare von dir starten den Agenten. Kommentare von anderen werden ignoriert.
- Der Agent nutzt immer DeepSeek V4.1 Flash. Tickets mit dem Label `schwer` setzt Claude selbst um; dort antwortet der Workflow nur mit einem Hinweis.
- Pull Requests, die der Agent öffnet, starten die CI nicht automatisch (eine GitHub-Regel für Bots).
  Deshalb prüft der Agent-Workflow selbst mit `npm run check` und schreibt das Ergebnis in den Pull Request.

## Kosten

- GitHub Actions ist für öffentliche Repos kostenlos.
- DeepSeek kostet pro Ticket meist nur Cent-Beträge. Den Verbrauch siehst du auf openrouter.ai unter **Activity**.
