// Tests für das Freischalten der Dungeons (src/systems/DungeonUnlock.ts, KONZEPT.md Abschnitt 6):
// Ein Dungeon geht auf, sobald der Boss des vorigen einmal gelegt ist. Der erste ist immer offen.
import { describe, expect, it } from 'vitest';
import type { DungeonData } from '../src/core/types';
import { getUnlockedDungeons, isDungeonUnlocked } from '../src/systems/DungeonUnlock';

// Ein Dungeon nur mit dem, worauf es hier ankommt.
function dungeon(id: string): DungeonData {
  return { id, name: id, minLevel: 1, maxLevel: 5, encounters: [], chestItemLevel: 1, xpPerEncounter: 1, xpBossBonus: 1 };
}

const LIST = [dungeon('eins'), dungeon('zwei'), dungeon('drei'), dungeon('vier')];

describe('getUnlockedDungeons', () => {
  it('zu Saisonbeginn ist nur der erste Dungeon offen', () => {
    expect(getUnlockedDungeons(LIST, []).map((entry) => entry.id)).toEqual(['eins']);
  });

  it('ist der Boss des ersten gelegt, geht der zweite auf', () => {
    expect(getUnlockedDungeons(LIST, ['eins']).map((entry) => entry.id)).toEqual(['eins', 'zwei']);
  });

  it('jeder gelegte Boss öffnet genau den nächsten Dungeon', () => {
    expect(getUnlockedDungeons(LIST, ['eins', 'zwei', 'drei']).map((entry) => entry.id)).toEqual(['eins', 'zwei', 'drei', 'vier']);
  });

  it('ein gelegter Boss weiter hinten öffnet keine Lücke davor', () => {
    expect(getUnlockedDungeons(LIST, ['drei']).map((entry) => entry.id)).toEqual(['eins']);
  });

  it('der letzte Dungeon öffnet nichts mehr, unbekannte ids stören nicht', () => {
    expect(getUnlockedDungeons(LIST, ['eins', 'zwei', 'drei', 'vier', 'gibtesnicht'])).toHaveLength(4);
  });

  it('die Reihenfolge der gelegten Bosse ist egal', () => {
    expect(getUnlockedDungeons(LIST, ['zwei', 'eins']).map((entry) => entry.id)).toEqual(['eins', 'zwei', 'drei']);
  });

  it('ohne Dungeons: leere Liste', () => {
    expect(getUnlockedDungeons([], ['eins'])).toEqual([]);
  });
});

describe('isDungeonUnlocked', () => {
  it('passt zu getUnlockedDungeons', () => {
    expect(isDungeonUnlocked(LIST, [], 'eins')).toBe(true);
    expect(isDungeonUnlocked(LIST, [], 'zwei')).toBe(false);
    expect(isDungeonUnlocked(LIST, ['eins'], 'zwei')).toBe(true);
    expect(isDungeonUnlocked(LIST, ['eins'], 'drei')).toBe(false);
  });

  it('ein unbekannter Dungeon ist nie offen', () => {
    expect(isDungeonUnlocked(LIST, ['eins', 'zwei'], 'gibtesnicht')).toBe(false);
  });
});
