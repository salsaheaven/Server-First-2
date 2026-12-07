# OpenCode einrichten (einmalig, auf deinem Rechner)

> Diese Konfiguration wurde ohne Zugriff auf die OpenCode-Doku geschrieben.
> Die mit ⚠️ markierten Stellen beim ersten Start prüfen.

1. OpenCode installieren (siehe opencode.ai).
2. OpenRouter-Konto anlegen, Guthaben aufladen (Limit ca. 20 €/Monat), API-Schlüssel erstellen.
3. Im Projektordner `opencode auth login` ausführen, „OpenRouter“ wählen, Schlüssel eingeben.
   Der Schlüssel landet in deinem Benutzerordner, **nie im Repo** (das Repo ist öffentlich).
4. ⚠️ Mit `opencode models` prüfen, wie die DeepSeek-Modelle genau heißen
   (erwartet: `openrouter/deepseek/deepseek-v4-flash` und `…-v4-pro`), und die ID in
   `opencode.json` sowie `.opencode/agents/entwickler.md` anpassen.
5. ⚠️ Prüfen, ob der Agent „entwickler“ erscheint (Tab-Taste wechselt den Agenten).
   Falls nicht: Ordner `.opencode/agents/` in `.opencode/agent/` umbenennen (ältere Versionen).

## Ein Ticket umsetzen (Stufe 1, von Hand)

```
git checkout main && git pull
opencode
```
Agent „entwickler“ wählen und schreiben: „Setz Ticket #12 um“ (Ticket-Text hineinkopieren).
Danach Pull Request öffnen, Claude prüft, du mergst.

Für Tickets mit dem Label `schwer`: Modell auf DeepSeek V4 Pro umstellen.
