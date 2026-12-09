// LootSystem: die Dungeon-Kiste mit Pity (KONZEPT.md, Abschnitt 5.2).
// Es würfelt Platz und Seltenheit eines Items aus und merkt sich,
// wie viele Kisten am Stück ohne Blau oder besser geöffnet wurden.
// Nach genug solcher Kisten ist die nächste garantiert mindestens Blau.

import type { Item, RarityId, Slot } from '../core/types';
import type { Random } from '../core/Random';
import { CHEST_PITY, DUNGEON_CHEST_WEIGHTS } from '../data/loot';
import { RARITIES } from '../data/rarities';
import { createItem } from './ItemFactory';

// Der gespeicherte Zustand des LootSystems: nur der Pity-Zähler.
export interface LootSaveData {
  chestsSinceRare: number;
}

// Die 3 möglichen Ausrüstungsplätze für eine Dungeon-Kiste.
const DUNGEON_SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// Die Reihenfolge der Seltenheiten als ids, von Grau bis Orange.
const RARITY_ORDER: readonly RarityId[] = RARITIES.map((entry) => entry.id);

// Ist diese Seltenheit mindestens die Pity-Seltenheit (also Blau oder besser)?
function isAtLeastMinRarity(rarity: RarityId): boolean {
  return RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf(CHEST_PITY.minRarity);
}

export class LootSystem {
  // So viele Kisten am Stück kamen ohne Blau oder besser.
  private chestsSinceRare: number;

  // Ein neues LootSystem startet mit einem leeren Pity-Zähler.
  constructor() {
    this.chestsSinceRare = 0;
  }

  // Gibt zurück, wie viele Kisten am Stück ohne Blau oder besser kamen.
  getChestsSinceRare(): number {
    return this.chestsSinceRare;
  }

  // Würfelt die Seltenheit einer Dungeon-Kiste aus und pflegt dabei den Pity-Zähler.
  rollDungeonRarity(random: Random): RarityId {
    // Ist die Pity erreicht, sind nur noch Seltenheiten ab minRarity erlaubt.
    const pityActive = this.chestsSinceRare >= CHEST_PITY.chestsWithoutRare;
    const allowed = RARITY_ORDER.filter((rarity) => !pityActive || isAtLeastMinRarity(rarity));

    // Die Summe der Gewichte aller erlaubten Seltenheiten.
    let totalWeight = 0;
    for (const rarity of allowed) {
      totalWeight += DUNGEON_CHEST_WEIGHTS[rarity];
    }

    // Gewichtet würfeln: eine Zahl von 0 bis zur Gesamt-Summe.
    const roll = random.next() * totalWeight;

    // Die erlaubten Seltenheiten der Reihe nach durchgehen und Gewichte aufaddieren.
    // Die erste, bei der die Summe größer als der Wurf ist, gewinnt.
    let sum = 0;
    let result: RarityId = CHEST_PITY.minRarity;
    for (const rarity of allowed) {
      sum += DUNGEON_CHEST_WEIGHTS[rarity];
      if (sum > roll) {
        result = rarity;
        break;
      }
    }

    // Zähler pflegen: Blau oder besser setzt ihn auf 0, sonst steigt er um 1.
    if (isAtLeastMinRarity(result)) {
      this.chestsSinceRare = 0;
    } else {
      this.chestsSinceRare += 1;
    }

    return result;
  }

  // Öffnet eine Dungeon-Kiste: würfelt Platz und Seltenheit und erzeugt daraus ein Item.
  openDungeonChest(options: { id: string; baseItemLevel: number }, random: Random): Item {
    const slot = random.pick(DUNGEON_SLOTS);
    const rarity = this.rollDungeonRarity(random);
    return createItem(
      { id: options.id, slot, rarity, baseItemLevel: options.baseItemLevel },
      random,
    );
  }

  // Speichert den Pity-Zähler als einfaches Objekt.
  toSaveData(): LootSaveData {
    return { chestsSinceRare: this.chestsSinceRare };
  }

  // Stellt ein LootSystem aus gespeicherten Daten wieder her.
  static fromSaveData(data: LootSaveData): LootSystem {
    const loot = new LootSystem();
    loot.chestsSinceRare = data.chestsSinceRare;
    return loot;
  }
}
