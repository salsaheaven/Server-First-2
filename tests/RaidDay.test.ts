// Tests für den Raid-Tag: Raid-Fortschritt, Taktik-Wahl, Beute „1 aus 3“ und Wochen-Sperre im Spiel.
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import { Random } from '../src/core/Random';
import type { Item } from '../src/core/types';
import { RAID_XP, WOLKENZITADELLE } from '../src/data/raids';
import { START_GROUP } from '../src/data/startGroup';
import { getRarity } from '../src/systems/ItemFactory';
import { getAvailableTactics, getBossMechanics, getRaidBoss } from '../src/systems/RaidDay';
import { RaidSeason } from '../src/systems/RaidSeason';
import { createStartGroup } from '../src/systems/StartGroup';

const TWINS = getRaidBoss(WOLKENZITADELLE, 'sturmzwillinge');

// Ein Spielstand kurz vor dem ersten Samstag, mit der Startgruppe auf einem Level und Item-Level.
function gameBeforeSaturday(level: number, itemLevel: number, seed = 1): Game {
  const data: GameSaveData = Game.newSeason(seed).toSaveData();
  data.day = 6;
  data.heroes = data.heroes.map((hero) => {
    const equipment: Partial<Record<'weapon' | 'armor' | 'trinket', Item>> = {};
    for (const slot of ['weapon', 'armor', 'trinket'] as const) {
      equipment[slot] = { id: `${hero.id}-${slot}`, slot, rarity: 'green', itemLevel, extraStats: [] };
    }
    return { ...hero, level, xp: 0, equipment };
  });
  return Game.fromSaveData(data);
}

describe('Bosse, Mechaniken und Taktiken', () => {
  it('die Sturmzwillinge haben die Mechaniken Doppelzauber und Sturmbund', () => {
    expect(getBossMechanics(TWINS).map((entry) => entry.id)).toEqual(['doppelzauber', 'sturmbund']);
  });

  it('die Boss-eigene Taktik ist erst nach einem Wipe wählbar', () => {
    expect(getAvailableTactics(TWINS, 0).map((tactic) => tactic.id)).toEqual(['careful', 'allIn']);
    expect(getAvailableTactics(TWINS, 1).map((tactic) => tactic.id)).toEqual(['careful', 'allIn', 'oneByOne']);
  });

  it('der Raid-Stand zu Saisonbeginn: Boss 1, nie versucht, alle Mechaniken verdeckt', () => {
    const status = RaidSeason.start(WOLKENZITADELLE).getStatus();
    expect(status).toMatchObject({ bossId: 'sturmzwillinge', bossNumber: 1, bestHealthPercent: 100, wipes: 0, everKilled: false });
    expect(status?.mechanics.every((entry) => entry.name === undefined)).toBe(true);
    expect(status?.tactics).toHaveLength(2);
  });
});

describe('Wipe am ersten Samstag', () => {
  it('die Startgruppe auf Level 1 wipt, der Bestwert sinkt und eine Mechanik wird aufgedeckt', () => {
    const raid = RaidSeason.start(WOLKENZITADELLE);
    const result = raid.playDay(createStartGroup(), undefined, new Random(1));
    expect(result.attempts).toHaveLength(1);
    const attempt = result.attempts[0];
    expect(attempt?.won).toBe(false);
    expect(attempt?.bestHealthPercentBefore).toBe(100);
    expect(attempt?.revealedMechanicId).toBe('doppelzauber');
    expect(result.killedBossIds).toEqual([]);
    expect(result.xpPerHero).toBe(RAID_XP.perAttempt);
    expect(result.fighterIds).toHaveLength(10);
    expect(result.guests).toHaveLength(5);

    const status = raid.getStatus();
    expect(status?.wipes).toBe(1);
    expect(status?.bestHealthPercent).toBe(attempt?.bossHealthPercent);
    expect(status?.mechanics.map((entry) => entry.name)).toEqual(['Doppelzauber', undefined]);
    expect(status?.tactics.map((tactic) => tactic.id)).toContain('oneByOne');
  });

  it('eine Taktik, die noch nicht wählbar ist, ist ein Fehler', () => {
    const raid = RaidSeason.start(WOLKENZITADELLE);
    expect(() => raid.playDay(createStartGroup(), 'oneByOne', new Random(1))).toThrow();
  });

  it('im Spiel: Raid-EP für die eigenen Helden, Gäste bekommen nichts', () => {
    const game = gameBeforeSaturday(1, 0);
    const report = game.endDay({ tacticId: 'careful' });
    expect(report.raid?.attempts[0]?.tacticId).toBe('careful');
    expect(report.heroes.map((hero) => hero.xpGained)).toEqual(START_GROUP.map(() => RAID_XP.perAttempt));
    expect(report.heroes.map((hero) => hero.heroId)).not.toContain('gast-1');
  });
});

describe('Boss-Kill und Beute', () => {
  it('eine starke Gruppe legt beide Bosse und bekommt zuerst 3 Karten für die Zwillinge', () => {
    const game = gameBeforeSaturday(15, 15);
    const report = game.endDay();
    expect(report.raid?.attempts[0]?.won).toBe(true);
    expect(report.raid?.killedBossIds).toEqual(['sturmzwillinge', 'nebelmotte']);
    expect(report.raid?.xpPerHero).toBe(RAID_XP.perAttempt + 2 * RAID_XP.killBonus);

    const loot = game.getPendingRaidLoot();
    expect(loot?.bossId).toBe('sturmzwillinge');
    expect(loot?.offers).toHaveLength(3);
    for (const offer of loot?.offers ?? []) {
      expect(['blue', 'purple', 'orange']).toContain(offer.item.rarity);
      expect(offer.item.itemLevel).toBe(TWINS.lootItemLevel + getRarity(offer.item.rarity).itemLevelBonus);
    }
  });

  it('erst die Beute vergeben, dann geht der Tag weiter; der Empfänger trägt das Item', () => {
    const game = gameBeforeSaturday(15, 15);
    game.endDay();
    expect(() => game.endDay()).toThrow();
    // Eine Karte wählen, die für jemanden ein Upgrade ist (bei Item-Level 15 sind es nicht alle).
    const offers = game.getPendingRaidLoot()?.offers ?? [];
    const index = offers.findIndex((entry) => entry.bestRecipientId !== undefined);
    expect(index).toBeGreaterThanOrEqual(0);
    const offer = offers[index];
    const pick = game.chooseRaidLoot(index);
    expect(pick.item).toEqual(offer?.item);
    expect(pick.recipientId).toBe(offer?.bestRecipientId);
    const recipient = game.getHeroes().find((hero) => hero.id === pick.recipientId);
    expect(recipient?.getEquipped(pick.item.slot)).toEqual(pick.item);
    // Danach wartet die Beute des zweiten Bosses, erst dann ist alles vergeben.
    expect(game.getPendingRaidLoot()?.bossId).toBe('nebelmotte');
    game.chooseRaidLoot(0);
    expect(game.getPendingRaidLoot()).toBeUndefined();
  });

  it('Sonntag nach dem Kill: Alle Bosse liegen, alle trainieren; am Montag steht der Boss wieder', () => {
    const game = gameBeforeSaturday(15, 15);
    game.endDay();
    game.chooseRaidLoot(0);
    game.chooseRaidLoot(0);
    expect(game.getRaidStatus()).toBeUndefined();
    const sunday = game.endDay();
    expect(sunday.weekday).toBe('sunday');
    expect(sunday.raid?.attempts).toEqual([]);
    expect(sunday.heroes.every((hero) => hero.task === 'training')).toBe(true);
    expect(game.getRaidStatus()).toMatchObject({ bossId: 'sturmzwillinge', everKilled: true, bestHealthPercent: 0 });
  });
});

describe('Speichern', () => {
  it('Raid-Fortschritt und offene Beute überstehen Speichern und Laden', () => {
    const game = gameBeforeSaturday(15, 15);
    game.endDay();
    const loaded = Game.fromSaveData(JSON.parse(JSON.stringify(game.toSaveData())) as GameSaveData);
    expect(loaded.getPendingRaidLoot()).toEqual(game.getPendingRaidLoot());
    expect(loaded.getRaidStatus()).toEqual(game.getRaidStatus());
    expect(loaded.toSaveData()).toEqual(game.toSaveData());
  });
});
