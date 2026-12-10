// Der Gilden-Chat der ersten Tage (KONZEPT.md, Abschnitt 10: „Tutorial ohne System“).
// OmaGerda erklärt in den ersten Tagen, was zu tun ist; die anderen plaudern dazwischen.
// Das sind reine Daten: an welchem Tag wer was schreibt. src/systems/GuildChat.ts liest sie aus.

// Eine Chat-Zeile: wer schreibt (id aus START_GROUP) und was.
export interface ChatLineData {
  speakerId: string;
  text: string;
}

// Alle Zeilen eines Tages (Tag 1 = erster Montag der Saison).
export interface ChatDayData {
  day: number;
  lines: readonly ChatLineData[];
}

// Der Chat der ersten acht Tage. Tage ohne Eintrag haben keinen Chat.
export const GUILD_CHAT: readonly ChatDayData[] = [
  {
    day: 1,
    lines: [
      { speakerId: 'omagerda', text: 'Ihr Lieben, willkommen auf dem neuen Server! Stellt erst mal eine Gruppe für die Moosgrotte zusammen: ein Tank, ein Heiler, drei Schaden. Ich hab Kekse dabei 🍪' },
      { speakerId: 'kaffeetank', text: 'bin dabei ☕ ich halt die Pilze auf' },
      { speakerId: 'omagerda', text: 'Wenn alle bereit sind, drückt oben auf „Tag beenden“. Dann geht es los.' },
    ],
  },
  {
    day: 2,
    lines: [
      { speakerId: 'omagerda', text: 'Gestern war aufregend! Die Gruppe bleibt stehen, ihr müsst sie nicht jeden Tag neu aufstellen.' },
      { speakerId: 'funkelfee', text: 'jede Kiste macht uns stärker ✨ ich will die lila Sachen!!' },
      { speakerId: 'omagerda', text: 'Wer nicht mitkommt, trainiert und bekommt trotzdem ein paar EP.' },
    ],
  },
  {
    day: 3,
    lines: [
      { speakerId: 'omagerda', text: 'Schaut mal auf das Item-Level, die große Zahl auf euren Karten. Jede Kiste geht an den, dem sie am meisten hilft.' },
      { speakerId: 'messerjoe', text: 'mein Dolch ist jetzt grün 😍' },
    ],
  },
  {
    day: 4,
    lines: [
      { speakerId: 'xxschattenxx', text: 'wenn Morla ihre Schlafsporen zaubert, tret ich ihr in die Kniekehle 😎' },
      { speakerId: 'omagerda', text: 'Das nennt man Konter, mein Junge. Schurken und Wächter können Zauber unterbrechen.' },
    ],
  },
  {
    day: 5,
    lines: [
      { speakerId: 'omagerda', text: 'Morgen ist Raid! Die Sturmzwillinge in der Wolkenzitadelle. Wir gehen zu zehnt, freie Plätze füllen Gäste aus anderen Gilden.' },
      { speakerId: 'messerjoe', text: 'bin nervös 😬' },
      { speakerId: 'omagerda', text: 'Keine Sorge. Beim ersten Mal fällt man um. Jeder Versuch zeigt uns mehr.' },
    ],
  },
  {
    day: 6,
    lines: [
      { speakerId: 'omagerda', text: 'Raid-Tag! Wählt eine Taktik oder probiert es erst mal ohne. Ein Wipe ist nicht schlimm: Wir merken uns den besten Versuch und lernen eine Mechanik dazu.' },
      { speakerId: 'funkelfee', text: 'Zwillinge, wir kommen ⚡' },
    ],
  },
  {
    day: 7,
    lines: [
      { speakerId: 'omagerda', text: 'Nach dem ersten Versuch gibt es eine Taktik nur für diesen Boss. Schaut mal rein 😊' },
    ],
  },
  {
    day: 8,
    lines: [
      { speakerId: 'omagerda', text: 'Neue Woche! Gelegte Bosse stehen montags wieder auf, unser Bestwert bleibt. Ab jetzt kommt ihr allein klar. Ich bin aber immer da 🍪' },
      { speakerId: 'kaffeetank', text: 'danke Oma ❤️' },
    ],
  },
];
