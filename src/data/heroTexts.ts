// Texte für den Helden-Steckbrief (KONZEPT.md, Abschnitt 3.7):
// ein Satz Erklärung je Fähigkeit und ein kleiner Lore-Text je Spielername.
// Reine Daten. Die Oberfläche liest sie über src/ui/heroSheetView.ts aus.

// Ein Satz je Fähigkeit, Schlüssel ist die id aus src/data/classes.ts.
// Bei Konter-Fähigkeiten sagt der Satz, welche Boss-Mechanik sie stoppt.
export const ABILITY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  // Wächter
  shieldBash: 'Haut mit dem Schild zu und hält den Gegner bei sich.',
  bulwark: 'Duckt sich hinter den Schild und nimmt 2 Runden lang 40 % weniger Schaden.',
  shieldPush: 'Stößt den Gegner mitten im Zaubern an und stoppt so große Zauber.',
  // Bärenhüter
  pawStrike: 'Ein kräftiger Prankenhieb, der den Gegner beschäftigt.',
  thickFur: 'Plustert das Fell auf und heilt sich selbst ein gutes Stück.',
  pawBreaker: 'Bricht mit der Tatze den Panzer des Bosses, bevor er fast unverwundbar wird.',
  // Priesterin
  lightSpark: 'Ein Funke Licht heilt den Verbündeten, der es am nötigsten hat.',
  blessingCircle: 'Ein Kreis aus Licht heilt die ganze Gruppe auf einmal.',
  purify: 'Löst einen Fluch, bevor er Schaden über Zeit macht.',
  // Schamane
  springWater: 'Frisches Quellwasser heilt einen Verbündeten.',
  gentleRain: 'Ein sanfter Regen heilt die ganze Gruppe 3 Runden lang ein bisschen.',
  calmingDrum: 'Beruhigende Trommeln dämpfen den Wutanfall des Bosses und heilen die Gruppe leicht.',
  // Schurke
  daggerStab: 'Schnelle Dolchstiche, Runde für Runde.',
  shadowSwirl: 'Wirbelt aus dem Schatten heran und trifft ein Ziel sehr hart.',
  kneeKick: 'Ein Tritt in die Kniekehle stoppt große Zauber.',
  // Berserker
  axeBlow: 'Ein wuchtiger Axthieb gegen ein Ziel.',
  whirlwind: 'Dreht sich mit der Axt und trifft alle Gegner.',
  armorSplitter: 'Spaltet den Panzer des Bosses, bevor er fast unverwundbar wird.',
  // Magier
  fireball: 'Ein Feuerball gegen ein Ziel.',
  meteor: 'Ruft einen Meteor herab, der ein Ziel enorm hart trifft.',
  banishCircle: 'Ein Bannkreis löst Flüche, bevor sie Schaden über Zeit machen.',
  // Jägerin
  arrowShot: 'Ein gezielter Pfeil gegen ein Ziel.',
  arrowRain: 'Lässt Pfeile auf alle Gegner regnen.',
  calmingArrow: 'Ein Beruhigungspfeil dämpft den Wutanfall des Bosses.',
};

// Ein kleiner Lore-Text je Spielername: Wer steckt hinter dem Helden? (wholesome, 1–2 Sätze)
// Schlüssel ist der Name aus src/data/startGroup.ts bzw. src/data/applicants.ts.
export const HERO_LORE: Readonly<Record<string, string>> = {
  // Startgruppe
  Kaffeetank: 'Kaffeetank spielt nur mit einer Tasse in der Hand und war noch nie vor dem dritten Kaffee müde. Er steht vorne, damit die anderen in Ruhe Kekse essen können.',
  OmaGerda: 'OmaGerda spielt seit 2004, bringt immer Kekse mit und heilt lieber zu früh als zu spät.',
  xXSchattenXx: 'xXSchattenXx hat den Namen mit 13 ausgesucht und findet ihn heute noch cool. Hinter der coolen Fassade steckt der hilfsbereiteste Schurke des Servers.',
  Messerjoe: 'Messerjoe ist immer ein bisschen nervös vor dem Raid, gibt dann aber alles. Er schreibt sich jede Boss-Mechanik auf einen Zettel neben der Tastatur.',
  Funkelfee: 'Funkelfee liebt alles, was glitzert, vor allem lila Beute. Ihre Feuerbälle sind laut, ihre Emojis noch lauter ✨',
  // Bewerber
  Heilomat: 'Heilomat heilt zuverlässig wie ein Automat und redet dabei kaum. Wenn er doch etwas schreibt, ist es ein Daumen hoch.',
  BrokkLP: 'BrokkLP nimmt jeden Raid für seine drei Zuschauer auf. Einer davon ist seine Mutter, und sie fiebert immer mit.',
  Pixelpaladin: 'Pixelpaladin spielt am liebsten auf alten Röhrenmonitoren und kennt jedes Spiel von früher. Er beschützt Neulinge aus Prinzip.',
  Nachtschicht: 'Nachtschicht kommt direkt von der Arbeit und ist um drei Uhr nachts am wachsten. Morgens sitzt sie trotzdem pünktlich beim Raid.',
  Lootfee: 'Lootfee freut sich über jede Kiste, auch wenn nichts für sie drin ist. Sie führt eine Liste, wer was bekommen hat, nur aus Spaß.',
  'Tante Trude': 'Tante Trude ist die Freundin von OmaGerda und hat ihr das Spiel eigentlich beigebracht. Sie strickt beim Warten auf den Raid.',
  Bossbub: 'Bossbub ist zwölf und darf nur am Wochenende länger spielen. Deshalb kennt er jeden Raid-Boss auswendig.',
  Zauberzwerg: 'Zauberzwerg ist klein, laut und mag große Explosionen. Er erklärt gern jedem, warum seine Taktik die beste ist.',
  'Kekskrümel': 'Kekskrümel hat immer Krümel auf der Tastatur und ein Lächeln im Chat. Er tauscht Rezepte mit OmaGerda.',
  Morgenmuffel: 'Morgenmuffel spricht vor zehn Uhr kein Wort. Danach ist sie die gute Laune der Gilde.',
  'Schildkröte42': 'Schildkröte42 spielt langsam, aber stirbt nie. Die 42 ist die Antwort auf alles, sagt er.',
  Pfeilpaul: 'Pfeilpaul hat im echten Leben einen Bogenschützen-Verein und trifft auch im Spiel fast immer. Er erklärt gern, wie man richtig zielt.',
  Glitzerglut: 'Glitzerglut ist Funkelfees beste Freundin aus dem Chat. Zusammen veranstalten sie Wettbewerbe um die schönste Rüstung.',
  'Rübenritter': 'Rübenritter hat einen Bauernhof und spielt nach dem Melken. Er bringt manchmal echte Möhren zum Gildentreffen mit.',
  DerDoktor: 'DerDoktor ist wirklich Arzt und nimmt das Heilen sehr ernst. Er rechnet jede Heilung im Kopf nach.',
  Moppelmagier: 'Moppelmagier liebt gemütliche Abende mit Pizza und Feuerbällen. Er nennt seinen Zauberstab „Herbert“.',
  Sturmsocke: 'Sturmsocke spielt immer in Kuschelsocken und wird bei Bosskämpfen trotzdem ganz wild. Ihr Lieblingsboss sind die Sturmzwillinge.',
  Ommm: 'Ommm meditiert vor jedem Raid und bleibt auch beim Wipe völlig ruhig. Seine Ruhe steckt die ganze Gruppe an.',
  Kaktusklaus: 'Kaktusklaus ist außen stachelig und innen ganz weich. Er sammelt echte Kakteen und benennt sie nach Raid-Bossen.',
  'Lagkönigin': 'Lagkönigin hat das langsamste Internet der Gilde und den besten Humor darüber. Wenn sie umfällt, war es immer der Lag.',
  Tankwart: 'Tankwart arbeitet an einer Tankstelle und hält im Spiel genauso tapfer die Stellung. Er füllt gern die Leben der anderen auf.',
  Nudelholz: 'Nudelholz backt nebenbei Brot und schreibt im Chat fast nur über Teig. Im Kampf ist er überraschend zäh.',
  Wurstbrot: 'Wurstbrot macht vor jedem Raid ein Wurstbrot und ist danach unschlagbar. Er hat noch nie einen Raid hungrig angefangen.',
  SirAfk: 'SirAfk ist öfter mal kurz weg, kommt aber immer genau rechtzeitig zum Boss zurück. Niemand weiß, wie er das macht.',
  Feierabend: 'Feierabend loggt sich jeden Tag um fünf ein und freut sich, dass endlich Zeit für die Gilde ist. Montags ist er besonders motiviert.',
  'Bärchen99': 'Bärchen99 kuschelt beim Spielen mit einem echten Teddy. Der Teddy war bei jedem Server First dabei.',
  Schnarchnase: 'Schnarchnase schläft gern beim Training ein, ist im Raid aber hellwach. Ihr Wecker klingelt mit der Raid-Fanfare.',
  Flinkefinger: 'Flinkefinger drückt mehr Tasten pro Minute als alle anderen zusammen. Manchmal sogar die richtigen.',
  'Kräuterhexe': 'Kräuterhexe hat einen echten Kräutergarten und kocht für jeden Tee nach einem Wipe. Sie weiß immer, wem es gerade nicht gut geht.',
  Raidmama: 'Raidmama organisiert alles: Termine, Gruppen und wer die Snacks mitbringt. Ohne ihre Erinnerung im Chat käme keiner pünktlich.',
};

// Ersatztext, falls ein Name einmal keinen eigenen Lore-Text hat.
export const DEFAULT_HERO_LORE = '{name} ist neu auf dem Server und erzählt bald mehr über sich.';
