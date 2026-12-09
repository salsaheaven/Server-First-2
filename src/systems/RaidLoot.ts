// RaidLoot: die Raid-Beute „1 aus 3“ (KONZEPT.md, Abschnitt 5.3).
// Nach einem Boss-Kill werden 3 Items gewürfelt. Orange gibt es nur hier.
// Zu jeder Karte wird der Held mit dem größten Upgrade angezeigt.
// Das eigentliche Vergeben trifft später der Spieler.

import type { Item, RarityId, Slot } from '../core/types';
import type { Random } from '../core/Random';
import { RAID_LOOT } from '../data/loot';
import { RARITIES } from '../data/rarities';
import { createItem } from './ItemFactory';
import { findBestRecipient, getUpgrade } from './ItemAssignment';
import type { Hero } from './Hero';

// Eine Karte der Raid-Beute.
export interface RaidLootOffer {
  item: Item;
  bestRecipientId: string | undefined; // Held mit dem größten Upgrade (undefined: für niemanden ein Upgrade)
  upgrade: number; // dessen Upgrade (0, wenn niemand)
}

// Die 3 möglichen Ausrüstungsplätze für eine Raid-Beute.
const RAID_SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// Die Reihenfolge der Seltenheiten als ids, von Grau bis Orange.
const RARITY_ORDER: readonly RarityId[] = RARITIES.map((entry) => entry.id);

// Würfelt eine Seltenheit gewichtet mit den Gewichten aus den Daten.
// Gewicht 0 kommt nie vor, weil die Summe dann nicht steigt.
function rollRarity(random: Random): RarityId {
  // Die Summe aller Gewichte.
  let totalWeight = 0;
  for (const rarity of RARITY_ORDER) {
    totalWeight += RAID_LOOT.rarityWeights[rarity];
  }

  // Eine Zahl von 0 bis zur Gesamt-Summe würfeln.
  const roll = random.next() * totalWeight;

  // Die Seltenheiten der Reihe nach durchgehen und Gewichte aufaddieren.
  // Die erste, bei der die Summe größer als der Wurf ist, gewinnt.
  let sum = 0;
  for (const rarity of RARITY_ORDER) {
    sum += RAID_LOOT.rarityWeights[rarity];
    if (sum > roll) {
      return rarity;
    }
  }

  // Hier landen wir nur, wenn alle Gewichte 0 sind. Das wäre ein Fehler in den Daten.
  throw new Error('rollRarity: Die Summe aller Gewichte ist 0.');
}

// Würfelt die Raid-Beute: 3 Items mit fortlaufenden ids aus dem Präfix.
// Platz und Seltenheit sind zufällig, das Item-Level kommt aus Grundwert plus Seltenheit.
export function rollRaidLoot(
  options: { idPrefix: string; baseItemLevel: number },
  random: Random,
): Item[] {
  const items: Item[] = [];

  for (let i = 0; i < RAID_LOOT.choices; i++) {
    const slot = random.pick(RAID_SLOTS);
    const rarity = rollRarity(random);
    const id = `${options.idPrefix}-${i + 1}`;
    items.push(createItem({ id, slot, rarity, baseItemLevel: options.baseItemLevel }, random));
  }

  return items;
}

// Beschreibt jede Karte in derselben Reihenfolge: welcher Held das größte Upgrade hätte und wie groß es ist.
// Die Funktion verändert keinen Helden.
export function describeRaidLoot(items: readonly Item[], heroes: readonly Hero[]): RaidLootOffer[] {
  return items.map((item) => {
    const recipient = findBestRecipient(heroes, item);
    return {
      item,
      bestRecipientId: recipient === undefined ? undefined : recipient.id,
      upgrade: recipient === undefined ? 0 : getUpgrade(recipient, item),
    };
  });
}
