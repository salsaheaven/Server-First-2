// Tests für Ticket #14: Ist eine Gruppe erlaubt? (1 Tank, 1 Heiler, 3 Schaden, alle im Kader)
import { describe, expect, it } from 'vitest';
import type { ClassId } from '../src/core/types';
import { Hero } from '../src/systems/Hero';
import { checkGroup } from '../src/systems/GroupRules';

const CLASSES: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage', 'mage'];
const ROSTER = CLASSES.map((classId, index) => new Hero({ id: `h${index}`, name: `H${index}`, classId, rarity: 'green' }));

describe('checkGroup', () => {
  it('erlaubt 1 Tank, 1 Heiler und 3 Schaden aus dem Kader', () => {
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h3', 'h4'], dungeonId: 'moosgrotte' })).toBeUndefined();
    expect(checkGroup(ROSTER, { heroIds: ['h5', 'h4', 'h1', 'h0', 'h3'], dungeonId: 'moosgrotte' })).toBeUndefined();
  });

  it('meldet einen unbekannten Dungeon', () => {
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h3', 'h4'], dungeonId: 'gibtsnicht' })).toBe('unknownDungeon');
  });

  it('meldet eine falsche Größe', () => {
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h3'], dungeonId: 'moosgrotte' })).toBe('size');
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'], dungeonId: 'moosgrotte' })).toBe('size');
  });

  it('meldet doppelte und unbekannte Helden', () => {
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h2', 'h4'], dungeonId: 'moosgrotte' })).toBe('duplicate');
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h1', 'h2', 'h3', 'x9'], dungeonId: 'moosgrotte' })).toBe('unknownHero');
  });

  it('meldet falsche Rollen', () => {
    expect(checkGroup(ROSTER, { heroIds: ['h0', 'h2', 'h3', 'h4', 'h5'], dungeonId: 'moosgrotte' })).toBe('roles');
  });
});
