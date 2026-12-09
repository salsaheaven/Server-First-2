// Gemeinsame Typen des Spiels. Sie beschreiben, wie die Daten aussehen,
// und werden von Logik, Daten und Oberfläche gemeinsam benutzt.

// Die 6 Seltenheiten, von gewöhnlich bis legendär.
export type RarityId = 'grey' | 'white' | 'green' | 'blue' | 'purple' | 'orange';

// Die 3 Ausrüstungsplätze eines Helden.
export type Slot = 'weapon' | 'armor' | 'trinket';

// Zusatzwerte, die ein Item je nach Seltenheit haben kann.
export type ExtraStat = 'crit' | 'haste' | 'health';

// Eine Seltenheit mit ihren Zahlen (die Werte stehen in src/data/rarities.ts).
export interface RarityData {
  id: RarityId;
  name: string;            // Anzeigename, z.B. "Lila"
  cssVar: string;          // CSS-Variable für die Farbe, z.B. "--rarity-purple"
  itemLevelBonus: number;  // so viel Item-Level kommt durch die Seltenheit dazu
  extraStatCount: number;  // so viele Zusatzwerte hat ein Item dieser Seltenheit
}

// Ein Zusatzwert mit Anzeigenamen.
export interface ExtraStatData {
  id: ExtraStat;
  name: string;            // Anzeigename, z.B. "Krit"
}

// Ein Ausrüstungsgegenstand.
export interface Item {
  id: string;
  slot: Slot;
  rarity: RarityId;
  itemLevel: number;       // der Hauptwert, die große Zahl
  extraStats: ExtraStat[]; // 0 bis 2 verschiedene Zusatzwerte
}
