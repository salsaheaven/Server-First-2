# Server First 2 – Entscheidungen

Stand: 2026-12-07 (Design-Gespräch nach Abschluss von Teil 1 „Gildenmanager“).
Dieses Dokument sammelt alle Entscheidungen. Daraus entstehen später `VISION.md`, `KONZEPT.md` und `CLAUDE.md`.

## Pitch

> Du gründest eine kleine Gilde auf einem frischen Server. Saison für Saison wächst ihr zusammen:
> aus Fremden werden Freunde, aus der Anfänger-Gilde eine Legende, die irgendwann um den World First mitspielt.

## Grundregeln

- **Motor = Raid + steigende Zahlen + EP-Balken.** Dafür spielt man.
- **Lack = wholesome Ton** (Stardew-Valley-Gefühl): keine Bösewichte, Rivalen gratulieren, Abschiede sind lieb.
  Wholesome ist eine Regel für Texte, Grafik und Sounds, **nie ein eigenes System**.
- **Prüffrage für jedes Feature:** Stärkt es den Raid oder lässt es eine Zahl sichtbar steigen? Wenn nein: nicht rein.
- **Höchstens 5 Kern-Systeme.** Kommt eins dazu, fliegt eins raus.
- **Jede Wahl braucht Vor- und Nachteile** (übernommen aus Teil 1).
- Die Helden sind **Spieler** eines MMOs (Spielernamen, Real-Life, Gilden-Chat), humorvoll und herzlich.

## Die 5 Kern-Systeme

1. **Helden:** Level, EP, 3 Ausrüstungsplätze (Waffe, Rüstung, Schmuck), Klasse mit Konter-Rolle
2. **Dungeons:** unter der Woche farmen für EP und Ausrüstung
3. **Raid:** Wochenziel am Wochenende und Saison-Finale
4. **Beute:** Kisten, Seltenheits-Farben Grau → Weiß → Grün → Blau → Lila → Orange, Pity, „1 aus 3“
5. **Saison und Liga:** Rennen gegen freundliche Rivalen, Gildenlevel, wer bleibt, wer neu kommt

## Entschieden

| Thema | Entscheidung |
|---|---|
| Plattform | Web (HTML/JS-Welt), keine Godot-Engine |
| Struktur | Roguelite: ein Durchlauf = eine **Saison** auf einem frischen Server |
| Saisonlänge | **Feste 6 Wochen** (42 Tage, 1 Tag = 1 Runde), wer früh fertig ist, spult zur Abschlussfeier vor |
| Wochen-Takt | Mo–Fr Dungeons, Sa/So Raid, Montag Rangliste |
| Raid | **10er-Raid** (2 Gruppen à 5), Kader ca. 12, ein Raid pro Saison mit ca. 6–8 Bossen |
| Erster Raid | **Ab Woche 1**, freie Plätze füllen schwache Gast-Spieler („Randoms“) |
| Boss-Fortschritt | Balken pro Boss: bester Versuch in %, ein Wipe ist sichtbarer Fortschritt |
| Spieler-Entscheidungen | **Aufstellung (Konter) + Boss-Taktik** (1 aus 2–3 vor einem Raid-Boss) |
| Boss-Wissen | **Lernen durch Wipes:** Mechaniken sind anfangs „???“, jeder Wipe deckt eine auf |
| Raid-Beute | **1 aus 3**, jede Karte zeigt, für wen sie das größte Upgrade ist, ein Klick vergibt sie |
| Alte Items | Werden **automatisch an Gast-Spieler verschenkt** → kleine Menge Gilden-EP. Kein Inventar. |
| Gold | **Gestrichen.** Keine Wirtschaft, kein Händler, keine Schmiede, keine Forschung, kein Verbessern. |
| Unglück | Kein Verlust während der Saison. Unglückliche (oft Bank, leer ausgegangen) **bleiben am Saisonende nicht** als Veteran. |
| Schlechte Saison | **Gilden-EP gibt es immer** (Boss-Kills, Level-Ups, „Erstes Mal“-Momente) |
| Klassen/Konter | **8 Klassen, 4 Konter, je 2 Klassen pro Konter**, keine Kraftpakete |
| Version 1 | **Bronze + Silber:** 1 Raid mit 6 Bossen, 6 Klassen, Gildenlevel bis 10, Aufstieg nach Silber |

## Roguelite: was zurückgesetzt wird, was bleibt

**Jede Saison frisch:** Level aller Helden (auch Veteranen), Ausrüstung, Raid-Fortschritt, Fortschritt der Rivalen, Bewerber.

**Zufällig je Saison:** Bewerber, Beute „1 aus 3“, Level-Up-Wahl (1 aus 3 Boni, ersetzt Talente),
eine **Server-Regel** (z.B. „Doppelte EP am Wochenende“), welche Raid-Bosse aus einem Pool, welche Rivalen.

**Bleibt (Meta):**
- **Gildenlevel** mit EP-Balken, die einzige Meta-Zahl (keine Währung zum Ausgeben)
- **Veteranen:** anfangs 1, später bis 4 Helden behalten; Name, Klasse, Persönlichkeit bleiben,
  pro überstandener Saison ein Stern ★ (+25 % EP, kleine feste Wirkung)
- **Liga** = Schwierigkeit: Bronze → Silber → Gold → Legendär. Top 2 am Saisonende = Einladung zum Aufstieg, kein Abstieg.
- **Freischaltungen nach Gildenlevel:** nur Dinge aus den 5 Kern-Systemen (Klassen, Veteranen-Plätze, Gründungs-Boni, Server-Regeln, Raid-Bosse, Ligen)
- **Gründungs-Bonus** 1 aus 3 zu Saisonbeginn (z.B. Bewerber Lila garantiert, Veteranen starten auf Level 5)
- **Chronik / Ehrenhalle:** reine Anzeige (Saison-Ergebnisse, ehemalige Helden)

**Bewusst nicht:** Meta-Skillbaum, zweite Währung, reine Werte-Boni, die das Spiel trivial machen, Grind-Zwang,
Freischaltungen, die ein neues System brauchen.

Ziel: etwa 15–20 Saisons à 1–2 Stunden bis zum Finale (World First in der Legendär-Liga).

## Gestrichen gegenüber Teil 1

Werkstätten (Schmiede, Alchemie, Handelskontor), Gildenarchiv/Forschung, Verbessern +1 bis +10, Händler und Vorräte,
Loot Council als eigener Bildschirm, Gold, Inventar, Gebäude-Wirtschaft, 15 → 8 Klassen, Talentbäume.

## Übernommen aus Teil 1 (Ideen, nicht Code)

Tag als Runde mit „Tag beenden“, Kampf als Szene, Tagesabschluss mit EP-Balken und Level-Up-Fanfare, Konter-System,
„Woran es lag“, Seltenheits-Farben, Kisten, Pity, Rivalen-Ticker, Logik getrennt von der UI, Zahlen in `data/`,
Zufall über eine eigene Random-Klasse, Tests, Simulations-Werkzeuge für das Balancing.

## Entschieden in Runde 5 (Spiel)

| Thema | Entscheidung |
|---|---|
| Arbeitstitel | „Server First 2“ (Endname vor der Veröffentlichung) |
| Technik | TypeScript (streng) + Vite + Svelte (Bildschirme) + PixiJS (nur Kampf-Szene) + Vitest |
| Kampf-Simulator | Neu und klein geschrieben, nur die Ideen aus Teil 1 |
| Klassen | 4 Konter (Unterbrechen, Fluch lösen, Panzer brechen, Wutanfall dämpfen); 8 Klassen: 2 Tanks, 2 Heiler, 4 Schaden; jede Klasse kontert genau eins; Gruppe = 1 Tank, 1 Heiler, 3 Schaden; kein „Unterstützer“ |
| Seltenheit der Helden | Bleibt (Grün bis Orange), erhöht nur Grundwerte |
| Klassen-Sets | Für Version 1 gestrichen |
| Dungeon-Beute | Eine Kiste pro Run, Item geht automatisch an den Helden mit dem größten Upgrade |
| Tagesaufgaben | Nur Dungeon oder Training (automatisch für alle ohne Gruppe); keine Verletzungen, kein Ausruhen |
| Sprache | Nur Deutsch, Texte aber von Anfang an in einer Textdatei |
| Zielgerät | Handy zuerst (Hochformat, ca. 390 px) |

## Entschieden in Runde 5 (Arbeitsweise mit KI-Agenten)

| Thema | Entscheidung |
|---|---|
| Rollen | Du = Produkt-Chef (Entscheidungen, Spieltest, Merge); Claude = Architekt + Lead Designer (Konzept, Schnittstellen, Tests, Tickets, Review); günstige Modelle in OpenCode = Entwickler-Agenten; GitHub Actions = Türsteher |
| Tickets | GitHub Issues mit fester Vorlage: Ziel, Dateien, Schnittstelle, „Fertig wenn“, „Nicht“ |
| Automatisierung | Start von Hand (Ticket in OpenCode kopieren), nach 3–5 Tickets Stufe 2 über GitHub |
| Test zuerst | Claude schreibt für Logik-Tickets vorher Typen und Tests; Agenten machen sie grün. UI-Tickets: Screenshot + Spieltest |
| Freigabe | Jeder Pull Request braucht CI-Grün + Review von Claude + Merge durch dich; kein Auto-Merge |
| Regeldatei | `AGENTS.md` ist die einzige Regelquelle, `CLAUDE.md` bindet sie nur ein |
| Modelle | Über OpenRouter, Ausgaben-Limit ca. 20 €/Monat; konkrete Modelle werden an den ersten Tickets getestet |
| Reihenfolge | Kein Agent schreibt Code, bevor der Entscheidungsbaum leer ist und `VISION.md`, `KONZEPT.md`, `AGENTS.md` stehen |

## Entschieden in Runde 6

**Die 8 Klassen** (jeder Konter: eine Tank/Heiler-Klasse + eine Schadens-Klasse; je 3 Fähigkeiten: Grundangriff bzw. Grundheilung, starke Fähigkeit mit Abklingzeit, Konter):

| Klasse | Rolle | Konter |
|---|---|---|
| Wächter | Tank | Unterbrechen |
| Bärenhüter | Tank | Panzer brechen |
| Priesterin | Heiler | Fluch lösen |
| Schamane | Heiler | Wutanfall dämpfen |
| Schurke | Nahkampf | Unterbrechen |
| Berserker | Nahkampf | Panzer brechen |
| Magier | Fernkampf | Fluch lösen |
| Jägerin | Fernkampf | Wutanfall dämpfen |

| Thema | Entscheidung |
|---|---|
| Klassen in Version 1 | Start mit 4 Klassen (1 Tank, 1 Heiler, 2 Schaden = 2 Konter), bis Gildenlevel 10 zwei weitere (6 in Version 1), die letzten 2 mit der Gold-Liga |
| Boss-Taktik | Jeder Raid-Boss hat 2–3 Taktiken mit Vor- und Nachteil (z.B. „Vorsichtig“, „Alles rein“, eine Boss-eigene Taktik, die erst nach einem Wipe sichtbar wird) |
| Werte | Leben, Kraft (Schaden bzw. Heilung), Rüstung. Item = Item-Level (Hauptwert) + 0–2 Zusatzwerte je nach Seltenheit (Krit, Tempo, Leben). Große Zahl: Item-Level des Helden |
| Dungeons | 4 Dungeons pro Bronze-Saison, steigendes Level, gehen nacheinander auf, jeder mit einer der 4 Konter-Mechaniken als Schwerpunkt |
| Level | Max-Level 20 pro Saison, erreichbar etwa in Woche 4; danach zählen Item-Level und Raid |
| Rivalen | 4 Rivalen-Gilden pro Server aus einem Pool, feste Persönlichkeit (Tempo, Glück), Rangliste jeden Montag, Kills sofort im Ticker (mit Glückwünschen) |
| Projektgerüst | `src/core`, `src/systems`, `src/data`, `src/ui` (Svelte), `src/scene` (PixiJS) |
| CI | Bei jedem Pull Request: strenges `tsc`, Vitest, ESLint, keine Datei über 250 Zeilen, Logik importiert nie UI oder Szene |
| Grafik | Fertige Pixel-Art-Pakete: zuerst kostenlose CC0-Pakete (z.B. Kenney) in einheitlichem Stil, später ein gekauftes Paket mit Animationen; vorerst keine KI-Grafik |
| Veröffentlichung | GitHub Pages aus `main`, Repo dafür öffentlich (seit 2026-12-07) |

## Entschieden in Runde 7

| Thema | Entscheidung |
|---|---|
| Aussehen | „Cozy Pixel“: warme helle Farben (Creme, Holz, Grün, Sonnengelb), runde weiche Karten, runde Pixel-Schrift für Überschriften, gut lesbare Textschrift, weiche CC0-Sounds; Abkehr vom dunklen „Gildenbuch“ |
| Inhalte | Claude entwirft Inhalte (Fähigkeiten, Bosse, Dungeons, Server-Regeln, Gründungs-Boni, Chat-Texte) im `KONZEPT.md`, du prüfst |
| Raid-Ablauf | Wochen-Sperre wie im MMO: Sa/So vom ersten lebenden Boss bis zum ersten Wipe; gelegte Bosse bleiben bis Montag tot, danach erneut legen (schneller, wieder Beute) |
| Gast-Spieler | Ca. 70 % Stärke, kein Konter, werden sichtbar ersetzt, sobald ein eigener Held auf die Position passt |
| Level-Up-Wahl | „1 aus 3“ auf Level 5, 10, 15, 20; dazwischen steigen nur Werte |
| Stimmung | Gesicht mit 3 Stufen (😊 😐 😢), keine Zahl; sinkt durch Bank-Tage und leer ausgehen, steigt durch Kills und Beute; 😢 am Saisonende = kein Veteran |
| Saisonende | Platzierung → Gilden-EP-Balken + Freischaltungen → Abschiede → Veteranen wählen → Aufstieg → Gründungs-Bonus → neue Saison |
| Speichern | Ein Spielstand im Browser, automatisch nach jedem Tag; Meta (Gildenlevel, Chronik) getrennt gespeichert |
| Balancing-Bot | Von Anfang an: spielt eine ganze Saison ohne Oberfläche, misst Kill-Tage und Platzierung |
| Vertical Slice | 1 Woche: 4 Klassen, 1 Dungeon, 1 Raid-Boss, Kisten, EP-Balken, Kampf-Szene, Cozy-Aussehen; ohne Meta, Rivalen, Stimmung |

## Entschieden in Runde 8

| Thema | Entscheidung |
|---|---|
| Tutorial | Kein eigenes System: ein freundliches Gildenmitglied erklärt in den ersten Tagen per Gilden-Chat, Info-Blasen (ⓘ) erklären Begriffe |
| Szenen | Beim „Tag beenden“: Alle / Nur Bosse / Keine, Tempo 1x/2x/4x |
| Dokumente | `VISION.md` (eine Seite, fest), `KONZEPT.md` (lebendig, mit Entscheidungs-Protokoll), `AGENTS.md` (Regeln für alle Modelle), `CLAUDE.md` (bindet nur `AGENTS.md` ein); `ENTSCHEIDUNGEN.md` geht im Konzept auf |
| Ablauf im Repo | Pro Ticket ein Zweig + Pull Request nach `main`, Squash-Merge; GitHub Pages veröffentlicht `main`; `main` ist immer spielbar |
| OpenCode-Agenten | Zuerst genau ein Agent „Entwickler“: günstiges Modell, ändert nur die Dateien aus dem Ticket, lässt Tests und `tsc` laufen |
| Modell | DeepSeek als Entwickler-Agent in OpenCode |
