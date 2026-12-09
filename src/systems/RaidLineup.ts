// RaidLineup: stellt die 10 Kämpfer für einen Raid-Tag zusammen (KONZEPT.md, Abschnitte 3.2 und 7.1).
// Aus dem Kader kommen je Rolle die eigenen Helden mit dem höchsten Item-Level in den Raid.
// Freie Plätze füllen Gast-Spieler, die schwächer sind und keinen Konter haben.

import type { ClassId, Item, Role, Slot } from '../core/types';
import { RAID_GUESTS, RAID_ROLES } from '../data/raids';
import { Hero } from './Hero';

// Die Reihenfolge der Rollen in der Aufstellung: erst Tanks, dann Heiler, dann Schaden.
const ROLE_ORDER: readonly Role[] = ['tank', 'healer', 'damage'];

// Die 3 Ausrüstungsplätze, die ein Gast-Spieler bekommt.
const GUEST_SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// Die Aufstellung für einen Raid-Tag.
export interface RaidLineup {
  fighters: Hero[];   // alle 10 Kämpfer: erst die Tanks, dann die Heiler, dann Schaden; je Rolle eigene Helden vor Gästen
  guestIds: string[]; // ids der Gäste in Aufstellungs-Reihenfolge: 'gast-1', 'gast-2', …
  benchIds: string[]; // eigene Helden ohne Platz, in Kader-Reihenfolge
}

// Baut die Aufstellung aus dem Kader.
// Die eigenen Helden werden nur gelesen und nie verändert.
export function buildRaidLineup(heroes: readonly Hero[]): RaidLineup {
  // 1. Eigene Helden nach Rolle sammeln. Die Kader-Reihenfolge bleibt dabei erhalten.
  const ownByRole = new Map<Role, Hero[]>();
  for (const role of ROLE_ORDER) {
    ownByRole.set(role, []);
  }
  for (const hero of heroes) {
    ownByRole.get(hero.getClass().role)?.push(hero);
  }

  // 2. Je Rolle die Helden mit dem höchsten Item-Level nach vorne sortieren.
  // Bei gleichem Item-Level bleibt die Kader-Reihenfolge stehen (stabile Sortierung).
  for (const role of ROLE_ORDER) {
    const own = ownByRole.get(role);
    if (own !== undefined) {
      own.sort((a, b) => b.getItemLevel() - a.getItemLevel());
    }
  }

  // 3. Je Rolle die passenden Plätze besetzen. Wer nicht mehr passt, kommt auf die Bank.
  const chosenByRole = new Map<Role, Hero[]>();
  const chosenIds = new Set<string>();
  for (const role of ROLE_ORDER) {
    const own = ownByRole.get(role) ?? [];
    const chosen = own.slice(0, RAID_ROLES[role]);
    chosenByRole.set(role, chosen);
    for (const hero of chosen) {
      chosenIds.add(hero.id);
    }
  }

  // Die Bank steht in Kader-Reihenfolge, nicht in Rollen-Reihenfolge.
  const benchIds = heroes.filter((hero) => !chosenIds.has(hero.id)).map((hero) => hero.id);

  // 4. Stärke der Gäste aus den eigenen Helden im Raid berechnen (ohne Bank).
  const ownFighters = heroes.filter((hero) => chosenIds.has(hero.id));
  const guestLevel = averageLevel(ownFighters);
  const guestItemLevel = averageItemLevel(ownFighters);

  // 5. Kämpfer in Aufstellungs-Reihenfolge sammeln: je Rolle erst die eigenen Helden, dann Gäste.
  const fighters: Hero[] = [];
  const guestIds: string[] = [];
  let guestNumber = 1;

  for (const role of ROLE_ORDER) {
    const chosen = chosenByRole.get(role) ?? [];
    for (const hero of chosen) {
      fighters.push(hero);
    }

    // So viele Plätze sind noch frei; sie werden von vorne mit Gästen gefüllt.
    const missing = RAID_ROLES[role] - chosen.length;
    const guestData = RAID_GUESTS[role];
    for (let index = 0; index < missing; index += 1) {
      const data = guestData[index];
      if (data === undefined) {
        break;
      }
      const guest = createGuest(`gast-${guestNumber}`, data.name, data.classId, guestLevel, guestItemLevel);
      guestNumber += 1;
      fighters.push(guest);
      guestIds.push(guest.id);
    }
  }

  return { fighters, guestIds, benchIds };
}

// Gibt das gerundete Durchschnitts-Level der eigenen Raid-Helden zurück.
// Ohne eigene Helden starten die Gäste auf Level 1.
function averageLevel(heroes: readonly Hero[]): number {
  if (heroes.length === 0) {
    return 1;
  }
  let total = 0;
  for (const hero of heroes) {
    total += hero.getLevel();
  }
  return Math.round(total / heroes.length);
}

// Gibt das abgerundete Durchschnitts-Item-Level der eigenen Raid-Helden zurück.
// Ohne eigene Helden bekommen die Gäste keine Items.
function averageItemLevel(heroes: readonly Hero[]): number {
  if (heroes.length === 0) {
    return 0;
  }
  let total = 0;
  for (const hero of heroes) {
    total += hero.getItemLevel();
  }
  return Math.floor(total / heroes.length);
}

// Erzeugt einen Gast-Spieler mit Level und (ab Item-Level 1) 3 grünen Items.
function createGuest(
  id: string,
  name: string,
  classId: ClassId,
  level: number,
  itemLevel: number,
): Hero {
  const guest = new Hero({ id, name, classId, rarity: 'green' });

  // Level über EP erreichen: Jeder Schritt gibt genau die EP für das nächste Level.
  while (guest.getLevel() < level) {
    guest.addXp(guest.getXpToNextLevel());
  }

  // Gäste bekommen nur dann Ausrüstung, wenn die eigenen Helden schon Item-Level haben.
  if (itemLevel > 0) {
    for (const slot of GUEST_SLOTS) {
      const item: Item = {
        id: `${id}-${slot}`,
        slot,
        rarity: 'green',
        itemLevel,
        extraStats: [],
      };
      guest.equip(item);
    }
  }

  return guest;
}
