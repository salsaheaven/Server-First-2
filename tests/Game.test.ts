// Tests für Ticket #14: der Tag-Ablauf (Game.endDay).
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import type { GroupAssignment } from '../src/core/types';
import { MOOSGROTTE, TRAINING_XP_SHARE } from '../src/data/dungeons';
import { START_GROUP } from '../src/data/startGroup';
import { getRarity } from '../src/systems/ItemFactory';

const START_IDS = START_GROUP.map((entry) => entry.id);
const GROUP: GroupAssignment = { heroIds: START_IDS, dungeonId: 'moosgrotte' };
const FULL_RUN_XP = MOOSGROTTE.encounters.length * MOOSGROTTE.xpPerEncounter + MOOSGROTTE.xpBossBonus;
const TRAINING_XP = Math.round(FULL_RUN_XP * TRAINING_XP_SHARE);

describe('Game.newSeason', () => {
  it('startet an Tag 1 mit der Startgruppe und ohne aufgestellte Gruppe', () => {
    const game = Game.newSeason(1);
    expect(game.getDay()).toBe(1);
    expect(game.getHeroes().map((hero) => hero.id)).toEqual(START_IDS);
    expect(game.getGroup()).toBeUndefined();
    expect(game.isSeasonOver()).toBe(false);
  });
});

describe('Gruppe aufstellen', () => {
  it('merkt sich eine erlaubte Gruppe und lehnt eine falsche ab', () => {
    const game = Game.newSeason(1);
    expect(game.checkGroup(GROUP)).toBeUndefined();
    game.setGroup(GROUP);
    expect(game.getGroup()).toEqual(GROUP);
    const wrong = { heroIds: START_IDS.slice(0, 4), dungeonId: 'moosgrotte' };
    expect(game.checkGroup(wrong)).toBe('size');
    expect(() => game.setGroup(wrong)).toThrow();
    expect(game.getGroup()).toEqual(GROUP);
    game.setGroup(undefined);
    expect(game.getGroup()).toBeUndefined();
  });
});

describe('Game.endDay an einem Dungeon-Tag', () => {
  it('ohne Gruppe trainieren alle', () => {
    const game = Game.newSeason(1);
    const report = game.endDay();
    expect(report.day).toBe(1);
    expect(report.weekday).toBe('monday');
    expect(report.week).toBe(1);
    expect(report.dungeonRun).toBeUndefined();
    expect(report.chest).toBeUndefined();
    expect(report.heroes.every((hero) => hero.task === 'training' && hero.xpGained === TRAINING_XP)).toBe(true);
    expect(game.getDay()).toBe(2);
  });

  it('mit Gruppe läuft sie den Dungeon, bekommt EP und öffnet eine Kiste', () => {
    const game = Game.newSeason(3);
    game.setGroup(GROUP);
    const report = game.endDay();
    const run = report.dungeonRun;
    expect(run?.dungeonId).toBe('moosgrotte');
    expect(report.heroes.map((hero) => hero.heroId)).toEqual(START_IDS);
    for (const hero of report.heroes) {
      expect(hero.task).toBe('dungeon');
      expect(hero.xpGained).toBe(run?.xpPerHero);
    }
    const chest = report.chest;
    expect(chest).toBeDefined();
    if (chest === undefined) return;
    expect(chest.item.itemLevel).toBe(MOOSGROTTE.chestItemLevel + getRarity(chest.item.rarity).itemLevelBonus);
    // Am ersten Tag hat niemand etwas an: das Item geht an den ersten Helden, nichts wird verschenkt.
    expect(chest.recipientId).toBe(START_IDS[0]);
    expect(chest.upgrade).toBe(chest.item.itemLevel);
    expect(chest.giftedItem).toBeUndefined();
    const recipient = game.getHeroes().find((hero) => hero.id === chest.recipientId);
    expect(recipient?.getEquipped(chest.item.slot)).toEqual(chest.item);
  });

  it('vergibt die EP wirklich und meldet Level und Item-Level', () => {
    const game = Game.newSeason(4);
    game.setGroup(GROUP);
    const report = game.endDay();
    for (const result of report.heroes) {
      const hero = game.getHeroes().find((entry) => entry.id === result.heroId);
      expect(result.levelBefore).toBe(1);
      expect(result.levelAfter).toBe(hero?.getLevel());
      expect(result.itemLevelAfter).toBe(hero?.getItemLevel());
    }
    expect(report.heroes.some((hero) => hero.levelAfter > 1)).toBe(true);
  });

  it('Helden ohne Gruppe trainieren, während die Gruppe im Dungeon ist', () => {
    const data = Game.newSeason(5).toSaveData();
    const extra: GameSaveData = {
      ...data,
      heroes: [...data.heroes, { id: 'neu', name: 'Neu', classId: 'mage', rarity: 'green', level: 1, xp: 0, equipment: {} }],
    };
    const game = Game.fromSaveData(extra);
    game.setGroup(GROUP);
    const report = game.endDay();
    const newcomer = report.heroes.find((hero) => hero.heroId === 'neu');
    expect(newcomer?.task).toBe('training');
    expect(newcomer?.xpGained).toBe(TRAINING_XP);
    expect(report.heroes.filter((hero) => hero.task === 'dungeon').length).toBe(5);
  });
});

describe('Game.endDay am Wochenende', () => {
  it('Samstag ist Raid statt Dungeon: keine Kiste, die eigenen Helden kämpfen im Raid', () => {
    const game = Game.newSeason(6);
    game.setGroup(GROUP);
    for (let day = 1; day <= 5; day++) game.endDay();
    const report = game.endDay();
    expect(report.weekday).toBe('saturday');
    expect(report.dungeonRun).toBeUndefined();
    expect(report.chest).toBeUndefined();
    expect(report.raid?.attempts).toHaveLength(1);
    expect(report.heroes.every((hero) => hero.task === 'raid')).toBe(true);
    expect(game.getDay()).toBe(7);
  });

  it('an Dungeon-Tagen gibt es keinen Raid', () => {
    const game = Game.newSeason(6);
    game.setGroup(GROUP);
    expect(game.endDay().raid).toBeUndefined();
  });
});

describe('Saison', () => {
  it('endet nach 42 Tagen', () => {
    const game = Game.newSeason(7);
    game.setGroup(GROUP);
    let last = game.endDay();
    while (!game.isSeasonOver()) {
      while (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
      last = game.endDay();
    }
    expect(last.day).toBe(42);
    expect(last.seasonOver).toBe(true);
    expect(() => game.endDay()).toThrow();
  });

  it('liefert mit demselben Startwert dieselbe Woche', () => {
    const first = Game.newSeason(8);
    const second = Game.newSeason(8);
    first.setGroup(GROUP);
    second.setGroup(GROUP);
    for (let day = 1; day <= 7; day++) {
      expect(first.endDay()).toEqual(second.endDay());
    }
  });
});

describe('Speichern und Laden', () => {
  it('spielt nach dem Laden genau so weiter wie ohne Speichern', () => {
    const game = Game.newSeason(9);
    game.setGroup(GROUP);
    for (let day = 1; day <= 3; day++) game.endDay();
    const copy = Game.fromSaveData(JSON.parse(JSON.stringify(game.toSaveData())) as GameSaveData);
    expect(copy.getDay()).toBe(4);
    expect(copy.getGroup()).toEqual(GROUP);
    for (let day = 4; day <= 10; day++) {
      expect(copy.endDay()).toEqual(game.endDay());
    }
  });
});
