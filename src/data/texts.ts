// Alle Texte der Oberfläche an einem Ort.
// So bleibt die Logik frei von Texten, und eine zweite Sprache wäre später leicht möglich.
// Platzhalter in geschweiften Klammern ({name}) füllt die Oberfläche mit fillText() aus src/ui/views.ts.

export const TEXTS = {
  app: {
    title: 'Server First 2',
    subtitle: 'Eine kleine Gilde auf einem frischen Server',
    comingSoon: 'Hier entsteht bald eure Gilde. OmaGerda hat schon Kekse gebacken 🍪',
    newSeason: 'Neue Saison starten',
  },
  weekdays: {
    monday: 'Montag', tuesday: 'Dienstag', wednesday: 'Mittwoch', thursday: 'Donnerstag',
    friday: 'Freitag', saturday: 'Samstag', sunday: 'Sonntag',
  },
  roles: { tank: 'Tank', healer: 'Heiler', damage: 'Schaden' },
  slots: { weapon: 'Waffe', armor: 'Rüstung', trinket: 'Schmuck' },
  classIcons: {
    guardian: '🛡️', bearwarden: '🐻', priestess: '✨', shaman: '🌿',
    rogue: '🗡️', berserker: '🪓', mage: '🔮', huntress: '🏹',
  },
  topBar: {
    day: 'Tag {day}',
    week: 'Woche {week}',
    raidDay: 'Raid-Tag',
    endDay: 'Tag beenden',
    seasonOver: 'Die Saison ist vorbei',
  },
  hero: {
    level: 'Level {level}',
    itemLevel: 'Item-Level {itemLevel}',
    xp: '{xp} / {max} EP',
    maxLevel: 'Max-Level',
  },
  group: {
    title: 'Gruppe für {dungeon}',
    hint: 'Wähle 1 Tank, 1 Heiler und 3 Schaden.',
    selected: '{count} von 5 ausgewählt',
    confirm: 'Gruppe aufstellen',
    clear: 'Gruppe auflösen',
    active: 'Diese Gruppe geht jeden Tag in den Dungeon, bis du sie änderst.',
    none: 'Noch keine Gruppe aufgestellt: Heute trainieren alle.',
    training: 'Wer nicht mitgeht, trainiert.',
    problems: {
      size: 'Eine Gruppe hat genau 5 Helden.',
      unknownHero: 'Dieser Held ist nicht in der Gilde.',
      duplicate: 'Jeder Held kann nur einmal mit.',
      roles: 'Es braucht genau 1 Tank, 1 Heiler und 3 Schaden.',
      unknownDungeon: 'Diesen Dungeon gibt es nicht.',
    },
  },
  dayEnd: {
    title: 'Tagesabschluss',
    bossDown: 'Geschafft! Der Boss nickt anerkennend und zieht sich zurück.',
    wipe: 'Fast! Noch {percent} %.',
    notReached: 'Bis zum Boss hat es heute nicht gereicht.',
    encounters: '{won} von {total} Begegnungen geschafft',
    noDungeon: 'Heute kein Dungeon: Alle haben trainiert.',
    chest: 'Kiste',
    chestItem: '{slot} ({rarity}) · Item-Level {itemLevel}',
    chestFor: '+{upgrade} Item-Level für {name}',
    chestGifted: 'Niemand brauchte es: an einen Gast-Spieler verschenkt.',
    dungeon: 'Dungeon',
    training: 'Training',
    xpGained: '+{xp} EP',
    levelUp: 'Level-Up! {from} → {to}',
    next: 'Weiter',
  },
} as const;
