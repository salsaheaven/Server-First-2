// Tests für „Woran es lag“ (src/systems/BattleHint.ts).
import { describe, expect, it } from 'vitest';
import type { BattleResult } from '../src/core/types';
import { BATTLE_HINTS } from '../src/data/battleHints';
import { getBattleHint } from '../src/systems/BattleHint';

// Ein Kampf-Ergebnis mit den Werten, auf die es ankommt.
function result(values: { won: boolean; bossHealthPercent: number; mechanicsHit: number; mechanicsCountered: number }): BattleResult {
  return {
    ...values, rounds: 10, survivorIds: [], damageByHero: {}, healingByHero: {}, events: [], fighters: [],
  };
}

describe('getBattleHint', () => {
  it('nach einem Sieg gibt es keinen Tipp', () => {
    expect(getBattleHint(result({ won: true, bossHealthPercent: 0, mechanicsHit: 5, mechanicsCountered: 0 }))).toBeUndefined();
  });

  it('trafen mehr Mechaniken als verhindert wurden: es lag an den Kontern', () => {
    expect(getBattleHint(result({ won: false, bossHealthPercent: 60, mechanicsHit: 3, mechanicsCountered: 1 }))).toBe('counters');
  });

  it('die Konter kommen vor „knapp“', () => {
    expect(getBattleHint(result({ won: false, bossHealthPercent: 5, mechanicsHit: 4, mechanicsCountered: 0 }))).toBe('counters');
  });

  it('eine einzelne Mechanik reicht nicht für den Konter-Tipp', () => {
    const hit = BATTLE_HINTS.minMechanicsHit - 1;
    expect(getBattleHint(result({ won: false, bossHealthPercent: 60, mechanicsHit: hit, mechanicsCountered: 0 }))).toBe('stronger');
  });

  it('wurden genauso viele verhindert wie trafen: nicht die Konter', () => {
    expect(getBattleHint(result({ won: false, bossHealthPercent: 60, mechanicsHit: 3, mechanicsCountered: 3 }))).toBe('stronger');
  });

  it('wenig Leben übrig: knapp', () => {
    expect(getBattleHint(result({ won: false, bossHealthPercent: BATTLE_HINTS.closePercent, mechanicsHit: 0, mechanicsCountered: 0 }))).toBe('close');
    expect(getBattleHint(result({ won: false, bossHealthPercent: BATTLE_HINTS.closePercent + 1, mechanicsHit: 0, mechanicsCountered: 0 }))).toBe('stronger');
  });

  it('sonst: stärker werden', () => {
    expect(getBattleHint(result({ won: false, bossHealthPercent: 90, mechanicsHit: 0, mechanicsCountered: 2 }))).toBe('stronger');
  });
});
