// ItemFactory: erzeugt neue Ausrüstungsgegenstände.
// Das Item-Level kommt aus dem Grund-Item-Level plus dem Bonus der Seltenheit.
// Die Zusatzwerte werden zufällig und ohne Doppelte aus den Daten gewählt.

import type { ExtraStat, Item, RarityData, RarityId, Slot } from '../core/types';
import type { Random } from '../core/Random';
import { EXTRA_STATS, RARITIES } from '../data/rarities';

// Sucht die Seltenheit mit der angegebenen id.
// Ist die id unbekannt, ist das ein Programmierfehler und wir werfen einen Fehler.
export function getRarity(id: RarityId): RarityData {
  const rarity = RARITIES.find((entry) => entry.id === id);
  if (rarity === undefined) {
    throw new Error(`getRarity: Unbekannte Seltenheit "${id}".`);
  }
  return rarity;
}

// Erzeugt ein Item aus Platz, Seltenheit und Grund-Item-Level.
// Die Zusatzwerte werden nur über die Klasse Random gewählt, damit Tests wiederholbar sind.
export function createItem(
  options: { id: string; slot: Slot; rarity: RarityId; baseItemLevel: number },
  random: Random,
): Item {
  const rarity = getRarity(options.rarity);

  // Alle möglichen Zusatzwerte als veränderbare Kopie, damit wir Gewählte entfernen können.
  const available: ExtraStat[] = EXTRA_STATS.map((stat) => stat.id);
  const extraStats: ExtraStat[] = [];

  // Genau so viele verschiedene Zusatzwerte wählen, wie die Seltenheit vorgibt.
  for (let i = 0; i < rarity.extraStatCount; i++) {
    const chosen = random.pick(available);
    available.splice(available.indexOf(chosen), 1);
    extraStats.push(chosen);
  }

  return {
    id: options.id,
    slot: options.slot,
    rarity: options.rarity,
    itemLevel: options.baseItemLevel + rarity.itemLevelBonus,
    extraStats,
  };
}
