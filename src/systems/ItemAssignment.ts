// ItemAssignment: verteilt neue Beute an den Helden mit dem größten Upgrade.
// Ein ersetztes altes Item oder ein Item, das niemand braucht, wird verschenkt.
// Die Regeln stehen in KONZEPT.md, Abschnitt 5.1 und 5.2.

import type { Item } from '../core/types';
import type { Hero } from './Hero';

// Ergebnis einer Verteilung.
export interface AssignmentResult {
  recipient: Hero | undefined; // wer das Item bekommen hat (undefined: niemand, es wird verschenkt)
  upgrade: number; // so viel Item-Level hat der Platz dazugewonnen (0, wenn niemand es bekommt)
  // Das verschenkte Item: das ersetzte alte Item oder das neue, wenn es niemand braucht.
  // undefined, wenn ein leerer Platz gefüllt wurde.
  giftedItem: Item | undefined;
}

// Gibt an, wie viel Item-Level der Held durch das Item im selben Platz dazugewinnt.
// Ein leerer Platz zählt als 0. Das Ergebnis kann negativ sein.
export function getUpgrade(hero: Hero, item: Item): number {
  const equipped = hero.getEquipped(item.slot);
  const currentLevel = equipped === undefined ? 0 : equipped.itemLevel;
  return item.itemLevel - currentLevel;
}

// Sucht den Helden mit dem größten Upgrade. Nur ein Upgrade größer als 0 zählt.
// Bei Gleichstand gewinnt der erste Held in der Liste.
export function findBestRecipient(heroes: readonly Hero[], item: Item): Hero | undefined {
  let best: Hero | undefined;
  let bestUpgrade = 0;

  for (const hero of heroes) {
    const upgrade = getUpgrade(hero, item);
    if (upgrade > bestUpgrade) {
      best = hero;
      bestUpgrade = upgrade;
    }
  }

  return best;
}

// Verteilt das Item an den besten Empfänger und gibt das Ergebnis zurück.
// Ohne Empfänger wird nichts verändert und das neue Item verschenkt.
export function assignItem(heroes: readonly Hero[], item: Item): AssignmentResult {
  const recipient = findBestRecipient(heroes, item);

  if (recipient === undefined) {
    return { recipient: undefined, upgrade: 0, giftedItem: item };
  }

  const upgrade = getUpgrade(recipient, item);
  const previous = recipient.equip(item);

  return { recipient, upgrade, giftedItem: previous };
}
