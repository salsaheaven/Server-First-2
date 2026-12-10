# Server First 2 – Konzept

Lebendiges Dokument: alle Regeln und Inhalte. Der feste Rahmen steht in `VISION.md`.
Abschnitte mit **(Entwurf)** sind Inhalts-Vorschläge des Lead Designers und warten auf die Prüfung durch den Produkt-Chef.
Alle Zahlen sind **Startwerte**; sie stehen später in `src/data/` und werden mit dem Saison-Bot gemessen.

---

## 1. Grundregeln

- **Motor = Raid + steigende Zahlen + EP-Balken.** **Lack = wholesome Ton**, nur in Texten, Grafik, Sounds.
- **Prüffrage:** Stärkt es den Raid oder lässt es eine Zahl sichtbar steigen? Wenn nein: nicht rein.
- **Höchstens 5 Kern-Systeme:** Helden, Dungeons, Raid, Beute, Saison und Liga.
- **Jede Wahl braucht Vor- und Nachteile.**
- **Keine Strafe, nur weniger Belohnung.** Während einer Saison geht nie etwas verloren.

---

## 2. Zeit: Tag, Woche, Saison

- **1 Tag = 1 Runde.** Ablauf: Gilden-Chat lesen → Gruppen aufstellen → „Tag beenden“ → Kämpfe als Szene
  (Wahl: Alle / Nur Bosse / Keine, Tempo 1x/2x/4x) → Tagesabschluss mit Kisten, EP-Balken, Level-Ups → Ausblick auf morgen.
- **Woche:** Mo–Fr Dungeons, Sa + So Raid, Montag Rangliste im Ticker.
- **Saison:** feste **6 Wochen = 42 Tage**. Tag 1 ist ein Montag. Wer früh fertig ist, kann zur Abschlussfeier vorspulen.
- Es gibt keine Spieluhr: alles passiert in `Game.endDay()`.

---

## 3. Helden

### 3.1 Werte
- **Leben**, **Kraft** (Schaden bzw. Heilung), **Rüstung**.
- **Level 1–20** pro Saison, Max-Level etwa in Woche 4. Danach zählen Item-Level und Raid.
- **Seltenheit** der Helden: Grün, Blau, Lila, Orange. Sie erhöht nur die Grundwerte.
- **Level-Up-Wahl** „1 aus 3“ auf Level 5, 10, 15, 20 (z.B. „+10 % Kraft“, „Konter wirkt stärker“, „+15 % Leben“). Dazwischen steigen nur Werte.
- Die große, sichtbare Zahl ist das **Item-Level des Helden** (Durchschnitt seiner 3 Items).

### 3.2 Gruppe und Kader
- **Gruppe = 5:** 1 Tank, 1 Heiler, 3 Schaden. **Raid = 10** (2 Gruppen).
- **Kader:** Start mit 5 Helden, höchstens **12**.
- **Tagesaufgabe:** Dungeon (in einer Gruppe) oder **Training** (automatisch für alle ohne Gruppe, ca. 30 % der Dungeon-EP). Am Wochenende ist der Raid die einzige Aufgabe.
- **Zwei Gruppen:** Ab 10 Helden im Kader kann eine zweite Gruppe aufgestellt werden, in denselben oder einen anderen offenen Dungeon. Jede Gruppe bekommt ihre eigene Kiste.
- **Raid-Aufstellung:** Der Spieler wählt bis zu 10 Helden für den Raid (2 Tanks, 2 Heiler, 6 Schaden). Wählt er niemanden, stellt das Spiel wie bisher nach Item-Level auf.
  Freie Plätze füllen Gäste. Wer nicht dabei ist, sitzt „auf der Bank“ (Stimmung sinkt).

### 3.3 Bewerber
- Jeden **Montag** erscheinen 3 Bewerber (zufällige Klasse aus allen 8, Seltenheit nach Woche: anfangs grün/blau, ab Woche 3 auch lila, ab Woche 5 selten orange).
- Aufnehmen kostet nichts, solange der Kader unter 12 ist. Nicht genommene Bewerber gehen am Sonntag.
- Neue Helden starten auf dem Level des schwächsten Helden im Kader minus 2 und bringen grüne Ausrüstung mit,
  2 Item-Level unter dem schwächsten Helden (sie holen schnell auf, weil Kisten an das größte Upgrade gehen).
- Zahlen und Namen in `src/data/applicants.ts`.

### 3.4 Stimmung
- Ein **Gesicht mit 3 Stufen** (😊 😐 😢), keine sichtbare Zahl (intern ein Wert, Zahlen in `src/data/mood.ts`).
- **Sinkt:** am Raid-Tag nicht dabei („auf der Bank“), 3 Tage am Stück nur Training.
- **Steigt:** Boss-Kill, Beute bekommen, erfüllter Wunsch (3.6), Level-Up-Wahl.
- **Folge in der Saison:** 😊 kämpft mit etwas mehr Kraft, 😢 mit etwas weniger (Startwert ±5 %). So zählt die Stimmung im Raid.
- **Folge am Saisonende:** Wer 😢 ist, kann kein Veteran werden und verabschiedet sich lieb. Während der Saison geht niemand.

### 3.5 Die Helden sind Spieler
- Spielernamen wie „Heilomat“, „xXSchattenXx“, „BrokkLP“, „OmaGerda“, „Kaffeetank“ (Liste in `src/data/`).
- Jeder hat eine kleine Persönlichkeit, die nur in Chat-Texten auftaucht (z.B. „Frühaufsteher“, „Theorycrafter“, „bringt immer Kuchen mit“).

### 3.6 Real Life: Absagen und Wünsche
Die Helden haben ein Leben neben dem Spiel. Das sorgt dafür, dass man die Gruppen immer wieder neu plant.
- Zu Beginn jedes Tages kann im Gilden-Chat etwas passieren (etwa jeden zweiten Tag, Zahlen in `src/data/realLife.ts`):
  - **Absage:** „Bin heute beim Fußball, sorry!“ Der Held ist **heute nicht da**: Er kann weder in eine Gruppe noch in den Raid und bekommt keine EP.
    Steht er in der aufgestellten Gruppe, muss sie neu aufgestellt werden (sonst trainieren heute alle).
  - **Wunsch:** „Ich würd heute gern mit OmaGerda in eine Gruppe“ oder „heute mal in den Flüsterwald“. Erfüllt man ihn, steigt die Stimmung.
    Nicht erfüllt passiert nichts (keine Strafe), aber der Wunsch kostet oft die beste Gruppe: Vor- und Nachteil.
- Am Raid-Wochenende sind Absagen seltener, damit der Raid nicht kippt. Es sagt nie mehr als ein Held am Tag ab.

### 3.7 Helden-Steckbrief
Jede Heldenkarte lässt sich antippen (außer beim Auswählen der Gruppe, dort gibt es ein kleines ⓘ). Es öffnet sich ein Steckbrief:
- **Kopf:** Klassen-Symbol, Name, Klasse und Rolle, Seltenheit, Level mit EP-Balken, Item-Level, Stimmung (Gesicht).
- **Werte:** Leben, Kraft, Rüstung, Krit-Chance (fertig berechnet, so wie im Kampf).
- **Ausrüstung:** die 3 Plätze mit Seltenheit und Item-Level (leer: „—“).
- **Fähigkeiten:** die 3 Fähigkeiten der Klasse mit einem Satz Erklärung, der Konter hervorgehoben („Unterbrechen: stoppt große Zauber“).
- **Level-Up-Boni:** die schon gewählten Boni und welche Stufen noch kommen (Level 5, 10, 15, 20, siehe 3.1).
- **Über mich:** ein kleiner Lore-Text als Spieler (Persönlichkeit aus 3.5), z.B. „OmaGerda spielt seit 2004, bringt immer Kekse mit und heilt lieber zu früh als zu spät.“
  Texte je Held in `src/data/`; Bewerber bekommen einen Text passend zu ihrer Persönlichkeit.

---

## 4. Klassen und Konter

### 4.1 Die 4 Konter
| Konter | Gegen-Mechanik (Boss) | Ohne Konter |
|---|---|---|
| **Unterbrechen** | Boss wirkt einen großen Zauber | Zauber trifft die ganze Gruppe |
| **Fluch lösen** | Fluch auf einem Helden, Schaden über Zeit | Fluch springt weiter |
| **Panzer brechen** | Boss wird fast unverwundbar | Kampf dauert lange, Boss wird wütend |
| **Wutanfall dämpfen** | Boss macht kurz viel mehr Schaden | Tank bzw. Gruppe nimmt viel Schaden |

**Wichtig:** Eine Mechanik ohne Konter macht den Kampf **sehr schwer**. Mit deutlich mehr Item-Level oder der passenden Taktik ist er theoretisch machbar,
praktisch ist er ein Ziel für spätere Saisons. Gast-Spieler haben keinen Konter.

### 4.1a Langsamer Start ohne Frust
In der ersten Saison kann die Startgruppe nur 2 der 4 Konter. Man farmt also nur 1–2 Dungeons und legt nur die ersten Raid-Bosse. Das ist gewollt.
Damit es nicht frustet:
- **Klar sagen, was fehlt und wann es kommt:** Bei Dungeon und Boss steht z.B. „Euch fehlt: Panzer brechen. Kommt mit dem Berserker (Gildenlevel 3).“ Nie ein Rätsel, warum etwas nicht klappt.
- **Die Reihenfolge passt:** Dungeons und Raid-Bosse fragen zuerst die Konter der Startgruppe ab. Gesperrt ist immer nur das Ende, nie der Anfang.
- **Fortschritt gibt es immer:** Gilden-EP für jeden Kill und jedes Level-Up, der beste Versuch an einem Boss bleibt als Prozent-Balken sichtbar.
- **Die Saison bleibt voll:** Auch mit 2 Dungeons gibt es genug Kisten, Level-Ups und Item-Level-Zuwachs für 6 Wochen.
- **Ziel für die Messung:** Nach Saison 1 etwa Gildenlevel 3 (Berserker), nach Saison 2–3 etwa Gildenlevel 6 (Schamane). Prüft der Saison-Bot.

### 4.2 Die 8 Klassen
Jede Klasse hat 3 Fähigkeiten: Grundangriff bzw. Grundheilung, eine starke Fähigkeit mit Abklingzeit, ihren Konter. **(Fähigkeiten der 4 Startklassen geprüft, die übrigen 4: Entwurf)**

| Klasse | Rolle | Grundfähigkeit | Starke Fähigkeit | Konter |
|---|---|---|---|---|
| 🛡️ Wächter | Tank | Schildschlag | **Bollwerk:** 2 Runden −40 % Schaden | **Schildstoß** (Unterbrechen) |
| 🐻 Bärenhüter | Tank | Prankenhieb | **Dickes Fell:** viel Leben, heilt sich leicht | **Tatzenbrecher** (Panzer brechen) |
| ✨ Priesterin | Heiler | Lichtfunke (ein Ziel) | **Segenskreis:** heilt die ganze Gruppe | **Läuterung** (Fluch lösen) |
| 🌿 Schamane | Heiler | Quellwasser (ein Ziel) | **Sanfter Regen:** Heilung über Zeit für alle | **Ruhetrommel** (Wutanfall dämpfen) |
| 🗡️ Schurke | Nahkampf | Dolchstich | **Schattenwirbel:** großer Treffer | **Kniekehlentritt** (Unterbrechen) |
| 🪓 Berserker | Nahkampf | Axthieb | **Wirbelsturm:** trifft alle Gegner | **Rüstungsspalter** (Panzer brechen) |
| 🔮 Magier | Fernkampf | Feuerball | **Meteor:** sehr großer Treffer, lange Abklingzeit | **Bannkreis** (Fluch lösen) |
| 🏹 Jägerin | Fernkampf | Pfeilschuss | **Pfeilhagel:** trifft alle Gegner | **Beruhigungspfeil** (Wutanfall dämpfen) |

Vor- und Nachteile (Entwurf): Wächter hält Spitzen besser aus, Bärenhüter hält länger durch. Priesterin heilt stark und schnell, Schamane gleichmäßig.
Schurke und Magier sind stark gegen einzelne Ziele (Bosse), Berserker und Jägerin gegen viele (Trash, Diener).

### 4.2a Startgruppe (geprüft)
**Kaffeetank** (Wächter), **OmaGerda** (Priesterin), **xXSchattenXx** (Schurke), **Messerjoe** (Schurke), **Funkelfee** (Magierin).
Also 1 Tank, 1 Heiler, 3 Schaden mit den Kontern Unterbrechen und Fluch lösen.

### 4.3 Freischaltung
- **Start:** Wächter, Priesterin, Schurke, Magier (Konter: Unterbrechen, Fluch lösen).
- **Version 1:** Berserker (Gildenlevel 3), Schamane (Gildenlevel 6).
- **Mit der Gold-Liga:** Bärenhüter, Jägerin.

---

## 5. Ausrüstung und Beute

### 5.1 Items
- **3 Plätze:** Waffe, Rüstung, Schmuck.
- **Item-Level** = Hauptwert. **Seltenheit** Grau → Weiß → Grün → Blau → Lila → Orange bestimmt das Item-Level-Plus und 0–2 Zusatzwerte (Krit, Tempo, Leben).
- **Kein Inventar.** Ein ersetztes Item wird automatisch **an einen Gast-Spieler verschenkt** und bringt ein wenig Gilden-EP.

### 5.2 Dungeon-Kisten
- **Der Spieler verteilt die Kiste selbst:** Nach dem Lauf zeigt die Kiste die Helden mit einem Upgrade (größtes zuerst vorgeschlagen). Man tippt einen an
  oder verschenkt das Item. Beute bekommen hebt die Stimmung. (Ersetzt die automatische Verteilung vom 2026-12-09.)
- Jeder Dungeon-Run bringt **eine Kiste** (Öffnen mit Animation und Sound).
- Das Item geht **automatisch an den Helden mit dem größten Upgrade**. Ist es für niemanden ein Upgrade, wird es verschenkt (Gilden-EP).
- **Pity:** Nach einer Reihe Kisten ohne Blau oder besser ist die nächste garantiert mindestens Blau (Zahlen in `src/data/`).

### 5.3 Raid-Beute
- Jeder Raid-Boss lässt **„1 aus 3“** fallen. Jede Karte zeigt, für wen sie das größte Upgrade ist („+12 Item-Level für Heilomat“).
- **Ein Klick** vergibt Item und Empfänger. Wer etwas wollte und leer ausgeht, verliert etwas Stimmung.
- Orange gibt es nur im Raid.

---

## 6. Dungeons (Dungeon 1–2 geprüft, 3–4 Entwurf)

4 Dungeons pro Bronze-Saison. Jeder hat eine Konter-Mechanik als Schwerpunkt und geht auf, sobald der Boss des vorigen einmal gelegt ist.
Aufbau: 2–3 Trash-Begegnungen + 1 Boss. Eine Gruppe pro Dungeon und Tag.

| # | Dungeon | Level | Schwerpunkt | Boss |
|---|---|---|---|---|
| 1 | **Die Moosgrotte** | 1–5 | Unterbrechen | **Pilzmutter Morla:** wirkt Schlafsporen |
| 2 | **Der Flüsterwald** | 5–10 | Fluch lösen | **Der alte Weidenmann:** verflucht mit Dornenranken |
| 3 | **Der stille Steinbruch** | 10–15 | Panzer brechen | **Granitwächter Bruno:** wird zu Stein |
| 4 | **Der Glutgarten** | 15–20 | Wutanfall dämpfen | **Feuersalamander Zisch:** bekommt Hitzeanfälle |

**Die Moosgrotte im Detail (geprüft):**
1. **Pilzlinge:** viele kleine Gegner, ungefährlich
2. **Sporenwirker:** wirken einen Schlafzauber, der unterbrochen werden muss
3. Boss **Pilzmutter Morla:** wirkt regelmäßig **Schlafsporen** (großer Zauber auf die Gruppe). Nicht unterbrochen, trifft er die ganze Gruppe mit viel Schaden.

**Der Flüsterwald im Detail (geprüft, gebaut):**
1. **Wurzelwichtel:** drei kleine Gegner, ungefährlich
2. **Dornenhexen:** verfluchen mit dem **Dornenfluch** (Schaden über Zeit), Priesterin und Magierin lösen ihn
3. Boss **Der alte Weidenmann:** verflucht mit **Dornenranken** und schlägt hart zu. Die Startgruppe kontert die Flüche, der Boss prüft vor allem Level und Ausrüstung.

Die Reihenfolge ist Absicht: Die ersten beiden Mechaniken kann die Startgruppe kontern, die letzten beiden erst mit freigeschalteten Klassen. In der ersten Saison sind Dungeon 3 und 4 deshalb spürbar schwerer.

Bosse sind **Prüfungen, keine Bösewichte**: Nach dem Sieg gibt es einen Handschlag, keinen Tod. („Morla nickt anerkennend und zieht sich in ihr Moos zurück.“)

---

## 7. Raid

### 7.1 Regeln
- **10 Spieler** (2 Gruppen à 5). Ab Woche 1 möglich: Freie Plätze füllen **Gast-Spieler** (ca. 70 % Stärke, kein Konter), die sichtbar ersetzt werden, sobald ein eigener Held auf die Position passt.
- **Wochen-Sperre:** Samstag und Sonntag kämpft der Raid vom ersten lebenden Boss bis zum ersten Wipe. Gelegte Bosse bleiben bis Montag tot, dann müssen sie erneut gelegt werden (schneller, wieder Beute).
- **Boss-Balken:** Der beste Versuch wird in Prozent gespeichert. Ein Wipe ist sichtbarer Fortschritt („Fast! Noch 12 %“).
- **Lernen durch Wipes:** Mechaniken eines neuen Bosses sind „???“. Jeder Wipe deckt eine auf.
- **Boss-Taktik:** vor jedem Boss 1 aus 2–3:
  - **Vorsichtig:** −20 % erhaltener Schaden, −15 % eigener Schaden (der Boss wird eher wütend)
  - **Alles rein:** +20 % eigener Schaden, +20 % erhaltener Schaden
  - **Boss-eigene Taktik:** erst nach einem Wipe sichtbar, entschärft eine Mechanik dieses Bosses

- **So läuft ein Raid-Tag in Version 1 (gebaut):**
  - Die Aufstellung ist automatisch: je Rolle die eigenen Helden mit dem höchsten Item-Level (2 Tanks, 2 Heiler, 6 Schaden), freie Plätze füllen Gäste auf dem Durchschnitts-Level, der Rest sitzt auf der Bank und trainiert.
  - Vor „Tag beenden“ wählt man die Taktik für den nächsten Boss (oder keine). Sie gilt für den ersten Boss des Tages.
  - Nach einem Kill muss erst die Beute „1 aus 3“ vergeben werden, dann geht der Tag weiter. Die Raid-Beute hat Grund-Item-Level 8 (Moosgrotte: 5), dazu der Zuschlag der Seltenheit.
  - EP: 200 für jeden eigenen Helden im Raid, +100 je gelegtem Boss. Gäste bekommen nichts.
  - Solange es nur Boss 1 gibt, ist der Sonntag nach einem Kill am Samstag ein Trainingstag.
  - Gemessen (`npm run messung:saison`, ohne Taktik): Woche 1 Wipe bei 79 %, Woche 2 Wipe bei 40 %, Woche 3 Kill zu 95 %, Woche 4 nur 79 %. **Offen:** der Knick in Woche 4 und dass ab Woche 3 fast die Hälfte der Dungeon-Kisten verschenkt wird.

### 7.2 Raid in Version 1: „Die Wolkenzitadelle“ (Boss 1–2 geprüft, 3–6 Entwurf)
| # | Boss | Prüft | Boss-eigene Taktik |
|---|---|---|---|
| 1 | **Die Sturmzwillinge** | Unterbrechen (zwei Zauberer gleichzeitig) | „Einer nach dem anderen“ |
| 2 | **Mutter Nebelmotte** | Fluch lösen | „Laternen anzünden“ |
| 3 | **Torhüter Brumm** (gutmütiger Steinriese) | Panzer brechen | „An den Rissen ansetzen“ |
| 4 | **Küchenmeister Grummel** | Wutanfall dämpfen | „Ofen abkühlen lassen“ |
| 5 | **Die Uhrwerk-Königin** | Unterbrechen + Panzer brechen | „Im Takt bleiben“ |
| 6 | **Aurelion, der alte Wolkendrache** | alle 4, in Phasen | „Den Drachen ehren“ |

**Die Sturmzwillinge im Detail (geprüft):** Zwei Zauberer, **Blitz** und **Donner**, wirken gleichzeitig große Zauber.
Eine Gruppe allein kann nicht beide unterbrechen, deshalb braucht es beide Raid-Gruppen.
- Mechaniken (anfangs „???“): **Doppelzauber** (beide zaubern gleichzeitig), **Sturmbund** (stirbt einer, wird der andere stärker)
- Taktiken: Vorsichtig, Alles rein, nach einem Wipe **„Einer nach dem anderen“** (Schaden auf einen Zwilling bündeln, der Sturmbund trifft schwächer)

**Mutter Nebelmotte im Detail (geprüft, gebaut):** Sie kommt mit zwei **Nebelfaltern**. Alle drei verfluchen mit dem **Nebelschleier**,
öfter als zwei Fluch-Löser schaffen; dazu wirft sie **Mottenstaub** auf alle (unterbrechen). Taktik nach einem Wipe: **„Laternen anzünden“** (Nebelschleier halb so stark).

Die ersten beiden Bosse kann die Startgruppe kontern. Realistisches Ziel in Saison 1: Boss 1–2, vielleicht Boss 3.
Aurelion ist das Saison-Finale: Er prüft, ob eine Gilde würdig ist, und verneigt sich nach dem Sieg.
Später (ab Silber) kommen weitere Bosse in einen Pool, aus dem jede Saison 6 gezogen werden.

---

## 8. Saison und Liga

### 8.1 Rivalen
- **4 Rivalen-Gilden pro Server**, aus einem Pool, mit fester Persönlichkeit (Tempo = `skill`, Glück = `luck`). Je höher die Liga, desto stärker.
- Die Rivalen kämpfen nicht wirklich: An jedem Raid-Tag versucht jeder Rivale seinen nächsten Boss (Chance steigt Woche für Woche,
  Zahlen in `src/data/rivals.ts`). Nach einem Kill geht es am selben Tag mit dem nächsten Boss weiter.
- **Server First:** Der erste Kill eines Bosses auf dem Server. Legt die eigene Gilde einen Boss am selben Tag wie ein Rivale, zählt sie zuerst.
- **Rangliste:** mehr verschiedene Bosse vor weniger, bei Gleichstand der frühere letzte neue Kill, dann die eigene Gilde.
  Sie ist immer aktuell (nicht nur montags), damit jeder Kill sofort sichtbar wird.
- Kills sofort im Ticker, mit Glückwünschen an dich und untereinander.
- Pool: **Eisenfaust** (die Top Dogs, ehrgeizig, aber fair), **Die Kuchenkrieger** (gemütlich, Glückspilze),
  **Mondlicht** (beständig), **Nordwind** (sprunghaft), **Die Spätschicht** (stark am Wochenende), **Funkenflug** (junge Gilde, wird schnell besser).

### 8.2 Ligen
| Liga | Rivalen | Realistisches Ziel |
|---|---|---|
| 🥉 Bronze | Gilden, die oft wipen | Erst die ersten Bosse, nach einigen Saisons den Endboss |
| 🥈 Silber | solide Gilden | Top 3 |
| 🥇 Gold | ehrgeizige Gilden | Server First |
| 💎 Legendär | die Top Dogs | World First (Finale des Spiels) |

- **Top 2 am Saisonende** = Einladung in die nächste Liga, sofern das Gildenlevel sie freigeschaltet hat. Es gibt keinen Abstieg.
- Die Liga ist die Schwierigkeit. Es gibt keinen zusätzlichen Schwierigkeits-Regler.

### 8.3 Server-Regel (Entwurf)
Jede Saison hat eine zufällige Server-Regel, möglichst mit Vor- und Nachteil:
- **Doppelte-EP-Wochenende:** Raid-Tage geben doppelte EP
- **Glückssträhne:** Kisten seltener, aber Bosse haben +10 % Leben
- **Wilde Bosse:** Wutanfälle öfter, dafür bessere Raid-Beute
- **Talentflut:** 4 statt 3 Bewerber pro Woche
- **Ruhiger Server:** Rivalen langsamer, aber weniger Gilden-EP
- **Schnelles Leveln:** +50 % EP, Item-Level wird früher zum Engpass

### 8.4 Saisonende
Die Abschlussfeier in dieser Reihenfolge: Platzierung → Gilden-EP-Balken füllt sich, Freischaltungen → liebe Abschiede → Veteranen wählen → Aufstieg ja oder nein → Gründungs-Bonus 1 aus 3 → neue Saison.

---

## 9. Meta: was über die Saisons bleibt

**Jede Saison frisch:** Level aller Helden (auch Veteranen), Ausrüstung, Raid-Fortschritt, Fortschritt der Rivalen, Bewerber.

### 9.1 Gildenlevel
Die einzige Meta-Zahl, ein EP-Balken (keine Währung). Gilden-EP gibt es **immer**, auch in einer schlechten Saison, für:
jeden Raid-Boss (beim ersten Mal doppelt), die Platzierung, einen Server First, „Erstes Mal“-Momente (erstes Orange, erster Held auf Level 20 …),
verschenkte Items.

### 9.2 Veteranen
- Am Saisonende **1 bis 4 Helden behalten** (Plätze nach Gildenlevel). Nicht möglich bei Stimmung 😢.
- Sie behalten Name, Klasse, Seltenheit und Persönlichkeit, starten aber auf Level 1 ohne Ausrüstung.
- Pro überstandener Saison ein **Stern ★**: +25 % EP und +2 % Werte pro Stern (höchstens 5 Sterne).

### 9.3 Freischaltungen (Entwurf)
| Gildenlevel | Freischaltung |
|---|---|
| 1 | 4 Start-Klassen, 1 Veteranen-Platz |
| 2 | Gründungs-Bonus wählbar |
| 3 | Klasse **Berserker** |
| 4 | Weitere Server-Regeln im Pool |
| 5 | 2. Veteranen-Platz |
| 6 | Klasse **Schamane** |
| 7 | Bewerber öfter Blau |
| 8 | Kisten-Pity greift früher |
| 9 | Weitere Gründungs-Boni |
| 10 | **Silber-Liga möglich** (Ende Version 1) |
| 12 | 3. Veteranen-Platz |
| 15 | **Gold-Liga möglich**, Klassen **Bärenhüter** und **Jägerin** |
| 18 | 4. Veteranen-Platz |
| 20 | **Legendär-Liga möglich**: World First |

### 9.4 Gründungs-Bonus (Entwurf)
Zu Saisonbeginn 1 aus 3:
- **Talentschmiede:** ein Bewerber in Woche 1 ist garantiert Lila
- **Eingespielt:** Veteranen starten auf Level 5
- **Volle Bude:** Start mit 7 statt 5 Helden
- **Frühstarter:** Dungeon 2 ist von Anfang an offen
- **Treue Gäste:** Gast-Spieler haben 85 % statt 70 % Stärke
- **Glückskiste:** Die erste Raid-Beute enthält garantiert ein Orange

### 9.5 Chronik
Reine Anzeige: Saison-Ergebnisse, Pokale, ehemalige Helden mit kleinen Erinnerungen („Saison 3: Kaffeetank hielt den Drachen 4 Minuten allein.“).

**Bewusst nicht:** Meta-Skillbaum, zweite Währung, große Werte-Boni, Grind-Zwang, Freischaltungen, die ein neues System brauchen.
Ziel: etwa 15–20 Saisons bis zum Finale.

---

## 10. Ton und Gilden-Chat (geprüft)

- **Tutorial ohne System:** **OmaGerda** (Priesterin der Startgruppe, die älteste Spielerin der Gilde) erklärt in den ersten Tagen im Chat, was zu tun ist („Ihr Lieben, stellt erst mal eine Gruppe für die Moosgrotte zusammen. Ich hab Kekse dabei 🍪“). Info-Blasen (ⓘ) erklären Begriffe.
- **Chat-Beispiele:** „Kaffeetank: bin heute etwas später, Kind hat Fieber 🤒“ · „Funkelfee: WIR HABEN DIE ZWILLINGE GELEGT 😭🎉“ ·
  „Eisenfaust: GG! Glückwunsch zum ersten Kill, ihr seid auf einem guten Weg 💪“
- **Wipe-Texte:** freundlich und mit Fortschritt („Fast! Noch 12 %. Jetzt wissen wir: Sie zaubern gleichzeitig!“).
- **Abschiede:** „xXSchattenXx: war eine schöne Saison mit euch ❤️ vielleicht sieht man sich wieder“

---

## 11. Aussehen

- **„Cozy Pixel“:** warme, helle Farben (Creme, Holz, sattes Grün, Sonnengelb), runde weiche Karten, runde Pixel-Schrift für Überschriften, gut lesbare Textschrift.
- Seltenheits-Farben leuchten auch auf hellem Grund.
- **Grafik:** zuerst kostenlose CC0-Pixel-Art-Pakete (z.B. Kenney) in einheitlichem Stil, später ein gekauftes Paket mit Charakter-Animationen. Vorerst keine KI-Grafik.
- **Kampf-Szene (Gerüst, Ticket #33):** Nach dem Kampf wird er als kleine Szene abgespielt: Helden links, Gegner rechts, Lebensbalken, Schadens- und Heilzahlen, Ansagen von Mechaniken und Kontern als Sprechblasen, Tempo 1x/2x/4x und „Überspringen“. Die Szene rechnet nichts selbst, sie spielt nur die Ereignisse des Simulators ab (`src/scene/playback.ts`). Vorerst Karten mit Emoji statt Pixel-Figuren; Dauer und Abstände in `src/data/scene.ts`.
- **Sounds:** weiche CC0-Sounds, Fanfare beim Level-Up und Kill, Kisten-Öffnen mit Spannung.
- **Handy zuerst** (Hochformat, ca. 390 px), danach PC.
- Farben nur über CSS-Variablen.

---

## 12. Technik

- **TypeScript (streng) + Vite + Svelte** (Bildschirme) **+ PixiJS** (nur die Kampf-Szene) **+ Vitest**.
- Kampf-Simulator **neu und klein**, nur die Ideen aus Teil 1 (Rundenablauf, Konter, „Woran es lag“).
- Ordner: `src/core`, `src/systems`, `src/data`, `src/ui`, `src/scene`, `tests`, `tools`.
- **CI** bei jedem Pull Request: strenges `tsc`, Vitest, ESLint, keine Datei über 250 Zeilen, die Logik importiert nie UI oder Szene.
- **Speichern:** ein Spielstand im Browser, automatisch nach jedem Tag; Meta (Gildenlevel, Chronik) getrennt gespeichert.
- **Oberfläche ↔ Spiel (Ticket #24):** Bildschirme sprechen nur mit `src/ui/gameState.svelte.ts`. Das hält das `Game`, speichert nach jeder Änderung automatisch
  (`SaveManager`, Speicherort von außen, `SAVE_VERSION` in `src/data/save.ts`) und liefert einfache Ansichten (`HeroView` in `src/ui/views.ts`), sodass Bildschirme den
  Spielzustand nie direkt verändern. Bausteine: `HeroCard`, `XpBar`. Jeder Bildschirm hat eine eigene Datei, damit Tickets parallel laufen können.
- **Balancing-Bot** von Anfang an: spielt eine ganze Saison ohne Oberfläche und misst Kill-Tage und Platzierung.
- **Sprache:** nur Deutsch, alle Texte aber in `src/data/texts.ts` (Englisch später möglich).
- **Veröffentlichung:** GitHub Pages aus `main` (Repo ist öffentlich).

---

## 13. Arbeitsweise mit KI-Agenten

- **Rollen:** Produkt-Chef (Mensch), Architekt + Lead Designer (Claude), Entwickler-Agent (OpenCode), Türsteher (GitHub Actions). Details in `AGENTS.md`.
- **Tickets** als GitHub Issues mit Vorlage (Ziel, Dateien, Schnittstelle, „Fertig wenn“, „Nicht“), klein: eine Datei bzw. ein Konzept.
- **Test zuerst:** Claude schreibt für Logik-Tickets vorher Typen und Tests. Bei UI-Tickets gelten Screenshot und Spieltest.
- **Ablauf:** pro Ticket ein Zweig und ein Pull Request nach `main`, CI-Grün + Review durch Claude + Merge durch den Produkt-Chef, Squash-Merge, kein Auto-Merge.
- **Automatisierung:** von Anfang an über GitHub Actions: Der Produkt-Chef kommentiert `/opencode` im Ticket (auch am Handy), der Agent öffnet einen Pull Request. Nur Kommentare des Repo-Besitzers starten ihn. Anleitung: `.opencode/README.md`.
- **Agent:** zuerst genau einer, „Entwickler“. **Modell: DeepSeek über OpenRouter**, immer **V4.1 Flash**. Richtig schwere Aufgaben setzt Claude selbst um (Label `schwer`), alles Einfache geht kostensparend an den Agenten. Ausgaben-Limit ca. 20 €/Monat.
- **Ein Ticket = ein eigener Pull Request:** Alles kommt über einen Pull Request auf `main`, jedes Ticket über seinen eigenen.
  Claude baut eigene Arbeit nur auf `main` auf, nie auf noch offenen Pull Requests, damit nichts unbemerkt mitkommt. Hängt ein Ticket von offenen PRs ab, wartet Claude, bis sie gemergt sind.
  PR-Titel nennen das Ticket immer mit „Ticket #<nr>“, die PR-Nummer ist eine andere.
- **Regeln:** `AGENTS.md` ist die einzige Regelquelle, `CLAUDE.md` bindet sie ein.
- **Arbeitsteilung (Erfahrung aus dem Simulator-Vergleich):** Genau beschriebene Tickets mit festen Tests löst DeepSeek zuverlässig. Den Aufbau eines Systems gibt Claude vor:
  Bei Grundbausteinen liefert Claude Gerüst und Schnittstellen (welche Dateien, wo der Zustand gebündelt ist), DeepSeek füllt sie aus.

---

## 14. Fahrplan

1. **Projektgerüst:** Vite, TypeScript, Svelte, Vitest, ESLint, CI, GitHub Pages, OpenCode-Konfiguration
2. **Vertical Slice (eine Woche):** 4 Klassen, 1 Dungeon, 1 Raid-Boss, Kisten, EP-Balken, Kampf-Szene, Cozy-Aussehen. Ohne Meta, Rivalen, Stimmung. **(fertig, 2026-12-10)**
3. **Volle Bronze-Saison:** 4 Dungeons, 6 Raid-Bosse, Rivalen, Stimmung, Saisonende
   - **Runde „Entscheidungen“ (Reihenfolge):** A Stimmung + Beute selbst verteilen, parallel der Helden-Steckbrief (3.7) → B Real Life (Absagen, Wünsche)
     → C Raid-Aufstellung → D Zwei Gruppen → E Level-Up-Wahl (wird im Steckbrief angezeigt)
4. **Meta:** Gildenlevel, Veteranen, Freischaltungen, Chronik
5. **Version 1:** Silber-Liga, 6 Klassen, Feinschliff, Veröffentlichung

---

## 15. Übernommen aus Teil 1 und gestrichen

**Übernommen (Ideen, nicht Code):** Tag als Runde, Kampf als Szene, Tagesabschluss mit EP-Balken und Fanfare, Konter, „Woran es lag“,
Seltenheiten, Kisten, Pity, Rivalen-Ticker, Logik getrennt von UI, Zahlen in `data/`, eigene Random-Klasse, Tests, Simulations-Werkzeuge.

**Gestrichen:** Werkstätten, Forschung, Verbessern, Händler und Vorräte, Loot Council als Bildschirm, Gold, Inventar, Gebäude-Wirtschaft,
15 → 8 Klassen, Talentbäume, Klassen-Sets, Verletzungen, Tutorial-System, zwei Sprachen.

---

## Entscheidungs-Protokoll

- **2026-12-07 – Design-Interview (Runden 1–8):** Nach Abschluss von Teil 1 „Gildenmanager“ wurde das Spiel neu gedacht:
  Saisons statt einer langen Kampagne, Helden sind Spieler, wholesome Ton, Raid als Motor, Gold und Inventar gestrichen,
  Web statt Godot, Arbeit mit KI-Agenten (DeepSeek über OpenCode). Ergebnis ist dieses Konzept.
  Offen zur Prüfung: alle Abschnitte mit **(Entwurf)**.
- **2026-12-07 – Langsamer Start:** In Saison 1 farmt man nur 1–2 Dungeons und legt nur die ersten Raid-Bosse (fehlende Konter). Das ist gewollt, solange es nicht frustet:
  klar anzeigen, was fehlt und wann es kommt; nur das Ende ist gesperrt, nie der Anfang. Raid-Reihenfolge dafür umgestellt (Sturmzwillinge und Nebelmotte zuerst).
- **2026-12-07 – Slice-Inhalte geprüft:** 4 Startklassen mit Fähigkeiten, Startgruppe (Kaffeetank, OmaGerda, xXSchattenXx, Messerjoe, Funkelfee),
  Moosgrotte mit Trash und Morla, Sturmzwillinge mit Doppelzauber und Sturmbund, Ton und Gilden-Chat.
- **2026-12-09 – Agent per Handy:** Die Stufe „von Hand am Rechner“ entfällt, damit kein Arbeitsrechner nötig ist. Der Agent läuft in GitHub Actions
  (`.github/workflows/agent.yml`), gestartet per Kommentar `/opencode`, nur durch den Repo-Besitzer. Schlüssel als GitHub-Secret mit Ausgaben-Limit bei OpenRouter.
  Modelle geprüft: `openrouter/deepseek/deepseek-v4.1-flash` (Standard), `openrouter/deepseek/deepseek-v4-pro` (Label `schwer`).
- **2026-12-09 – Nur DeepSeek Flash:** Der Agent nutzt immer DeepSeek V4.1 Flash, kein V4 Pro. Richtig schwere Aufgaben (Label `schwer`) setzt Claude selbst um.
  Leitlinie: kostensparend, alles Einfache an den Agenten auslagern.
- **2026-12-09 – Feste Modell-Version:** Der Agent nutzt `openrouter/deepseek/deepseek-v4.1-flash-1017` (beliebteste Version bei OpenRouter, feste Version statt „immer die neueste“).
- **2026-12-09 – Experiment Kampf-Simulator:** Der Simulator wird zweimal gebaut, von DeepSeek (Ticket) und von Claude, mit denselben Tests.
  Verglichen werden Tests, Regeltreue, Lesbarkeit, Umfang, Kampfgefühl (Simulation) und Kosten. Ziel: ein Maßstab, wie groß und schwer Tickets für DeepSeek sein dürfen.
- **2026-12-09 – Kampfregeln:** Jede Konter-Art hat genau eine feste Wirkung, wenn sie nicht gekontert wird (Unterbrechen: Gruppenschaden, Fluch: Schaden über Zeit,
  Panzer: Boss nimmt weniger Schaden, Wutanfall: Boss macht mehr Schaden). Deshalb schlafen Morlas Schlafsporen nicht mehr ein, sie treffen die ganze Gruppe. Details in `src/core/types.ts` (MechanicData).
- **2026-12-09 – Ergebnis Simulator-Vergleich:** Beide Fassungen bestehen alle 40 Tests und halten die Regeln ein. Sie rechnen fast gleich: In 443 von 450 Testkämpfen
  stimmen Sieger und Rundenzahl überein, der Rest sind nur andere Würfel-Reihenfolgen. DeepSeek brauchte 5 Minuten, 812 Zeilen, lange Übergabe-Listen (9 Werte pro Funktion),
  eine Datei bei 249 von 250 Zeilen. Claude: 476 Zeilen, Kampfzustand gebündelt in `Battle`. Gemergt wird Claudes Fassung, weil der Simulator das Herzstück ist, das noch
  viel erweitert wird. Folgerung: siehe „Arbeitsteilung“ in Abschnitt 13.
  Kosten bei OpenRouter für alle Agent-Läufe bis hier (Tickets #1, #3, #5): zusammen 0,03 $ (459 000 Token, 72 % aus dem Zwischenspeicher).
- **2026-12-09 – Balancing-Befund:** Mit den jetzigen Zahlen gewinnt die Startgruppe jeden Kampf der Moosgrotte zu 100 %, auch Morla auf Level 1 ohne Unterbrecher
  (`npm run messung:kampf`). Morla und die Diener werden beim Balancing deutlich stärker.
- **2026-12-09 – Nebenmodell:** In `opencode.json` ist auch `small_model` auf `openrouter/deepseek/deepseek-v4.1-flash-1017` festgelegt.
  Sonst nimmt OpenCode für Nebenaufgaben (z.B. Titel) ein eigenes Standardmodell, das über OpenRouter Geld kostet oder fehlschlägt.
- **2026-12-09 – Balancing Moosgrotte:** Ziele: Trash ist immer schaffbar, dauert aber ein paar Runden. Morla ist am ersten Tag (Level 1, ohne Ausrüstung)
  ein spannender Kampf, den man meistens knapp gewinnt; ab Level 2 mit etwas Ausrüstung ist sie sicher. Ohne Unterbrecher ist Morla im ganzen
  Level-Bereich der Grotte (1–5) nicht zu schaffen, der Boss-Balken sinkt aber sichtbar mit jedem Level; erst mit deutlich mehr Item-Level (Level 8) klappt es.
  Neue Werte (`src/data/enemies.ts`): Pilzling 110 Leben / 14 Kraft, Sporenwirker 260 / 20 (Schlafzauber 2,5), Morla 1400 / 78 (Schlafsporen 2,5).
  Messung (200 Kämpfe je Zeile): Morla Level 1: 68 % Sieg, Ø 23 Runden, Ø 1,6 Überlebende; Level 2–8: 100 %, 13 → 6 Runden.
  Ohne Unterbrecher: Level 1–5: 0 %, Boss übrig 82 % → 71 % → 60 % → 43 % → 19 %; Level 8: 100 %. Pilzlinge 100 % (4,5 Runden auf Level 1), Sporenwirker 100 % (6,6 Runden).
  **Offen für den Saison-Bot:** Ausrüstung wirkt sehr stark (3 grüne Items verdoppeln fast die Kraft), deshalb der Sprung von Level 1 auf 2.
  Erst prüfen, wenn Kisten und Tag-Ablauf stehen.
- **2026-12-09 – Slice-Plan (Entwurf):** Die nächsten Bausteine des Vertical Slice, in dieser Reihenfolge:
  Startgruppe, Kalender, Kiste mit Pity, Beute verteilen, Dungeon-Lauf (DeepSeek, je ein Ticket mit festen Tests); danach Tag-Ablauf `Game.endDay()` (Claude, `schwer`).
  Regeln dafür (Startwerte):
  - **Dungeon-Lauf:** Begegnungen der Reihe nach, jeder Kampf beginnt mit vollem Leben (kein Haushalten über Kämpfe). Der Lauf endet mit dem ersten verlorenen Kampf.
    EP gibt es je gewonnener Begegnung, beim Boss-Kill einen Zuschlag. Die Kiste gibt es für jeden Lauf, auch ohne Boss-Kill (keine Strafe, nur weniger Belohnung).
    Moosgrotte: 50 EP je Begegnung, +50 für Morla (voller Lauf = 200 EP), Kisten-Grund-Item-Level 5.
  - **Kiste:** Gewichte Grau 25, Weiß 35, Grün 25, Blau 12, Lila 3 (Orange nur im Raid). **Pity:** Nach 7 Kisten ohne Blau oder besser ist die 8. garantiert
    mindestens Blau (gewürfelt nur unter Blau und besser, mit denselben Gewichten). Der Zähler wird gespeichert. Der Platz (Waffe, Rüstung, Schmuck) ist zufällig.
  - **Beute verteilen:** Upgrade = Item-Level des neuen Items minus Item-Level im selben Platz (leer = 0). Das Item geht an den Helden mit dem größten Upgrade
    (bei Gleichstand der erste in der Liste). Ist es für niemanden ein Upgrade (> 0), wird es verschenkt. Ein ersetztes Item wird ebenfalls verschenkt.
  - **Kalender:** Tag 1 ist ein Montag, 6 Wochen à 7 Tage, Samstag und Sonntag sind Raid-Tage, nach Tag 42 ist die Saison vorbei.
- **2026-12-09 – Ausrüstung bleibt automatisch:** Dungeon-Beute wird weiter automatisch verteilt (größtes Item-Level-Upgrade), Raid-Beute wählt der Spieler („1 aus 3“).
  Bewusst kein Vorrang für einzelne Helden und keine Auswahl bei Kisten. Nach dem ersten Handy-Test prüfen, ob die Wahl fehlt;
  mögliche kleine Lösungen wären „Vorrang für einen Helden“ oder „Kiste zeigt 2–3 Kandidaten“.
- **2026-12-09 – Tag-Ablauf (Ticket #14):** `Game` hält den Zustand gebündelt (Tag, Kader, Gruppe, Kisten-Pity, Zufall), `Game.endDay()` spielt einen Tag und liefert einen `DayReport`.
  Regeln: Die Gruppe (genau 1 Tank, 1 Heiler, 3 Schaden) bleibt stehen, bis man sie ändert. Ohne Gruppe trainieren alle. Die Kiste geht an das größte Upgrade
  im **ganzen Kader**, nicht nur in der Gruppe (Trainierende holen so auf). Am Wochenende trainieren vorerst alle, bis der Raid kommt. Training richtet sich
  nach dem Dungeon der Gruppe, ohne Gruppe nach dem ersten Dungeon (30 % von 200 = 60 EP).
- **2026-12-09 – Erste Saison-Messung (`npm run messung:saison`, 200 Saisons, Startgruppe immer in der Moosgrotte):**
  Morla-Kill am Tag 1: 66 %, ab Tag 2: 100 %. Level Ø: Tag 1 → 2, Tag 4 → 5, Tag 12 → 8, Tag 19 → 10. Item-Level Ø: Tag 5 → 2,4, Tag 12 → 4,8, Tag 19 → 6,6.
  **Befund:** Ausrüstung kommt viel langsamer als im Kampf-Mess-Werkzeug angenommen (dort 3 grüne Items je Held). Eine Kiste pro Tag für 15 Plätze heißt:
  Jeder Held bekommt nur etwa alle 5 Tage ein Item. Der offene Punkt „Ausrüstung zu stark“ ist damit entschärft, dafür steigt das Item-Level (die große Zahl)
  bisher nur langsam. **Offen:** Wenn Dungeon 2 und der Raid stehen, prüfen, ob mehr Kisten nötig sind (z.B. eine je gewonnener Begegnung).
- **2026-12-09 – Jedes Ticket über seinen eigenen PR:** PR #20 (Tag-Ablauf) war auf den noch offenen Agent-PRs #15–#19 aufgebaut und hat deren Code beim Merge mitgenommen.
  Dadurch blieben #15–#19 und die Tickets #9–#13 offen, obwohl ihr Code schon auf `main` war. Der Produkt-Chef verlor so den Überblick. Neue Regel in Abschnitt 13.
- **2026-12-09 – Raid-Kampf (Ticket #25):** Gast-Spieler kämpfen mit 70 % ihrer Werte und kontern nie. Neu im Simulator: **Bund** (Sturmbund: stirbt ein Zwilling,
  macht der andere 6-fachen Schaden) und **Boss-Taktik** (Vorsichtig, Alles rein, „Einer nach dem anderen“ halbiert den Sturmbund). Ohne Taktik rechnet der Kampf genau wie vorher.
  Sturmzwillinge (`src/data/enemies.ts`): je 3400 Leben, 65 Kraft, Doppelzauber alle 2 Runden (2,2), Sturmbund +500 %. Ziel: Woche 1–2 Wipe mit sichtbarem Fortschritt,
  Woche 3 entscheidet die Taktik, ab Woche 4 sicher. Messung (Startgruppe + 5 Gäste, Item-Level aus der Saison-Messung, 200 Kämpfe):
  Woche 1 (Lvl 6): 0 %; Woche 2 (Lvl 8): 0 %, mit Vorsichtig nur knapp verloren; Woche 3 (Lvl 10): ohne Taktik 28 %, Vorsichtig 63 %, Alles rein 2 %, Einer nach dem anderen 100 %;
  Woche 4 (Lvl 12): 95–100 %. **Beobachtung:** Mehr Schaden ist nicht immer besser (Lvl 13 ohne Taktik nur 67 %, weil der erste Zwilling früher fällt und Phase 2 länger dauert).
  Mit Taktik 100 %. Gewollt im Sinne „jede Wahl hat Vor- und Nachteile“; mit dem Saison-Bot weiter beobachten.
- **2026-12-10 – Runde 4: Szene, Chat, Klänge (Tickets #49, #50, #51):**
  - **Kampf des Tages (gebaut, #51):** Nach „Tag beenden“ läuft genau **ein** Kampf als Szene: im Dungeon der letzte Kampf (Boss oder der verlorene Kampf), im Raid der letzte Versuch.
    Alle Kämpfe nacheinander wären an jedem Tag zu lang. Tempo 1x/2x/4x (wird für die nächsten Kämpfe gemerkt), „Überspringen“, danach „Weiter“ zur Beute bzw. zum Tagesabschluss.
    Trainingstage ohne Kampf gehen direkt zum Tagesabschluss. Das Kampf-Ergebnis hält dafür die Kämpfer zu Kampfbeginn fest (`BattleResult.fighters`), weil die Helden nach dem Tag schon aufgestiegen sind.
  - **Gilden-Chat (#49):** vorerst nur nach Tag (Tag 1–8, Inhalte in `src/data/chat.ts`), OmaGerda erklärt Gruppe, Kiste, Item-Level, Konter, Raid, Taktik und Wochen-Sperre. Noch kein Chat nach Ereignissen (Kill, Wipe).
  - **Klänge (#50):** vorerst **keine Sound-Dateien**: Der Browser erzeugt weiche Töne selbst (Web-Audio, Zahlen in `src/data/sounds.ts`). CC0-Sounds können sie später ersetzen. Ton aus/an wird im Browser gemerkt.
- **2026-12-10 – Claude mergt selbst:** Auf Wunsch des Produkt-Chefs mergt Claude geprüfte Pull Requests selbst (nach `npm run check`, Testmerge und Browser-Test). Ziel: die erste spielbare Version ohne Warten auf einzelne Merges fertigstellen. Regel in `CLAUDE.md` und `AGENTS.md`.
- **2026-12-10 – Erste spielbare Version (Vertical Slice) fertig:** Eine ganze Saison (42 Tage) ist spielbar: Gruppe aufstellen, Moosgrotte, Kisten mit Animation,
  EP und Level, Raid am Wochenende mit Taktik, Bestwert, Mechaniken und Beute „1 aus 3“, Kampf-Szene, „Woran es lag“, Gilden-Chat mit OmaGerda (Tag 1–8),
  Klänge mit Ton aus/an, Saison-Abschluss und Pixel-Schrift für Überschriften (Pixelify Sans, OFL, vom Produkt-Chef erlaubt).
  Browser-Durchlauf einer ganzen Saison bei 390 px ohne Fehler: Zwillinge in Woche 1–2 Wipe, ab Woche 3 Kill; Ende mit Level 17, Item-Level 8–13.
  **Offen für den nächsten Schritt (nach dem Handy-Test):** Knick der Kill-Chance in Woche 4 (95 % → 79 %), ab Woche 3 wird fast die Hälfte der Dungeon-Kisten
  verschenkt, „Neue Saison starten“ steht am Saisonende doppelt (Kopfleiste und Abschluss), Chat nur nach Tag (noch nicht nach Kill oder Wipe).
- **2026-12-10 – Flüsterwald und Mutter Nebelmotte (Bronze-Saison, Etappe 1):** Der Produkt-Chef fand die erste Version „noch sehr wenig“. Plan: die volle Bronze-Saison
  in drei Etappen: (1) mehr Inhalt, (2) Bewerber, (3) Rivalen. Etappe 1: Dungeon 2 und Raid-Boss 2 (Zahlen in `src/data/enemies.ts`).
  - **Fluch-Kapazität:** Konter haben Abklingzeit 3, zwei Fluch-Löser schaffen also nur etwa einen Konter alle 1,5 Runden. Ein Boss allein wird damit immer gekontert;
    erst die Nebelfalter (drei Verflucher) lassen Flüche durch, sodass Konter und Taktik zählen.
  - Messung `npm run messung:kampf` (Item-Level = 2 × Level): Weidenmann Level 5 Wipe bei 31 %, Level 6: 60 % Sieg, ab Level 7: 100 %.
    Nebelmotte Level 10: Wipe bei 39 %; Level 12: 23 % (Laternen 13 %); Level 13: 49 % Sieg, mit Laternen 95 %; Level 14: 88 %, mit Laternen 100 %.
  - Messung `npm run messung:saison` (Bot wechselt ab Level 5 in den Flüsterwald, ohne Taktik): Weidenmann übrig 83 % (Tag 5) → 38 % (Tag 12) → erster Kill Woche 3,
    ab Woche 4 sicher. Item-Level an Tag 19: 9,5 (vorher 6,7). Zwillinge: Woche 2 Sonntag 30 % Kill, Woche 3: 89 %. Nebelmotte: Woche 3 etwa 20 % Kill,
    Woche 4: etwa 80 %, ab Woche 5: 90 % und mehr.
  - Ein Raid-Tag kann jetzt zwei Kills bringen; die Beute wird nacheinander vergeben (Tests in `RaidDay.test.ts` und `Game.test.ts` darauf angepasst).
  - **Offen:** Ab Woche 4 wird wieder mehr als die Hälfte der Kisten verschenkt (Dungeon 3 fehlt noch). Freischalten der Dungeons kommt mit Ticket #79 und dem Einbau danach.
- **2026-12-10: Bewerber (Etappe 2 der Bronze-Saison).** Abschnitt 3.3 festgelegt. Ein „Gildenlevel“ gibt es noch nicht, deshalb hängt die Seltenheit an der Woche.
  Bewerber bringen grüne Ausrüstung mit (Item-Level des schwächsten Helden minus 2), damit sie im Raid sofort besser sind als Gäste
  (die haben nur 70 % Stärke und keine Konter). Das stärkt den Raid (eigene Konter statt Gäste) und fängt verschenkte Kisten auf.
- **2026-12-10: Bewerber im Spiel.** `Game` hält die Bewerber der Woche (`ApplicantPool`), würfelt am Montag neue (die alten gehen) und nimmt mit
  `hireApplicant` auf; `SAVE_VERSION = 4`. Messung `npm run messung:saison -- --bewerber` (Bot nimmt alle auf, bis 12 im Kader):
  Zwillinge Woche 2 Samstag 68 % Kill (ohne Bewerber 6 %), ab Woche 3 sicher. Nebelmotte Woche 3: 29 % (ohne 20 %), Woche 4: 84 %.
  Verschenkte Kisten Woche 5: 4 % (ohne 55 %), Woche 6: 12 % (ohne 75 %). Der Knick in Woche 4 ist damit vorerst aufgefangen; Dungeon 3 ist nicht mehr dringend.
- **2026-12-10: Rivalen (Etappe 3 der Bronze-Saison).** Abschnitt 8.1 festgelegt: ausgewürfelter Fortschritt je Raid-Tag, Server First, immer aktuelle Rangliste.
  Bronze-Tempo: erster Boss ab Woche 2, zweiter ab Woche 3. Stärkt den Raid: Der Raid bekommt ein Rennen gegen andere Gilden.
- **2026-12-10: Rivalen im Spiel.** `Game` hält die Liga (`RivalLeague`), trägt an Raid-Tagen erst die eigenen Kills ein, dann würfeln die Rivalen;
  `DayReport.guildKills`, `getRanking(name)`, `getGuildKills()`; `SAVE_VERSION = 5`. Die Zustands-Typen von Game stehen jetzt in `gameTypes.ts`.
  Messung `npm run messung:saison` (200 Saisons, Bot ohne Taktik): ohne Bewerber Platz 1 in 51 %, Server First Zwillinge 31 %, Nebelmotte 51 %;
  mit Bewerbern Platz 1 in 59 %, Server First Zwillinge 74 %, Nebelmotte 59 %. Erster Kill auf dem Server im Schnitt Woche 2,1 bzw. 3,2.
  Bronze ist damit gewinnbar, aber nicht sicher.
- **2026-12-10: Bronze-Saison, alle drei Etappen fertig.** Mehr Inhalt (Flüsterwald, Mutter Nebelmotte, Dungeon-Wahl), Bewerber (Leiste zum Aufnehmen, einklappbar),
  Rivalen (Rangliste im Raid-Bildschirm und am Saisonende, Server-Ticker im Tagesabschluss). **Offen:** Glückwünsche im Gilden-Chat nach Kills,
  Chat reagiert auf Ereignisse, doppelter „Neue Saison“-Knopf, Dungeon 3, Stimmung (3.4).
- **2026-12-10: Mehr Entscheidungen an jedem Tag (Wunsch des Produkt-Chefs nach dem Handy-Test).** Bisher: einmal Gruppe wählen, dann nur „Tag beenden“.
  Neu geplant: Beute selbst verteilen (5.2), Raid-Aufstellung und zwei Gruppen (3.2), Real Life mit Absagen und Wünschen (3.6, Idee des Produkt-Chefs),
  Level-Up-Wahl (3.1), Helden-Steckbrief zum Antippen (3.7, ebenfalls Wunsch des Produkt-Chefs). Die Stimmung bekommt eine Folge schon in der Saison (±5 % Kraft), damit Bank, Beute und Wünsche zählen.
  Absagen sind keine „Verletzungen“ (bewusst nicht im Spiel): Sie dauern nur einen Tag und sind lieb erzählt.
- **2026-12-10: Helden-Steckbrief gebaut (3.7).** Jede Heldenkarte öffnet per Antippen den Steckbrief, beim Gruppe-Wählen über das ⓘ. Texte in `src/data/heroTexts.ts`:
  ein Satz zu jeder der 24 Fähigkeiten, ein Lore-Text zu jedem der 35 Spielernamen (Bewerber über ihren Namen, Ersatztext für unbekannte Namen).
  Noch nicht drin, weil die Systeme fehlen: Stimmung (3.4) im Kopf und gewählte Level-Up-Boni (3.1); bis dahin zeigt der Steckbrief nur die Stufen 5, 10, 15, 20.
