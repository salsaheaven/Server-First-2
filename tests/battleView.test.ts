// Tests für den Kampf des Tages (src/ui/battleView.ts) und die Kämpfer im Kampf-Ergebnis.
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import { Random } from '../src/core/Random';
import { MOOSGROTTE } from '../src/data/dungeons';
import { PILZMUTTER_MORLA } from '../src/data/enemies';
import { DEFAULT_ENEMY_ICON, ENEMY_ICONS } from '../src/data/scene';
import { TEXTS } from '../src/data/texts';
import { createStartGroup } from '../src/systems/StartGroup';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';
import { buildSceneData, getDayBattle } from '../src/ui/battleView';

const GROUP = { heroIds: ['kaffeetank', 'omagerda', 'xxschattenxx', 'messerjoe', 'funkelfee'], dungeonId: 'moosgrotte' };

// Ein Spielstand am ersten Samstag mit starken Helden (Level 12, Item-Level 10).
function gameOnSaturday(): Game {
  const data: GameSaveData = Game.newSeason(1).toSaveData();
  data.day = 6;
  data.heroes = data.heroes.map((hero) => ({ ...hero, level: 12, xp: 0 }));
  return Game.fromSaveData(data);
}

describe('BattleResult.fighters', () => {
  it('hält Helden und Gegner zu Kampfbeginn fest, erst die Helden', () => {
    const heroes = createStartGroup();
    const result = simulateBattle(heroes, [PILZMUTTER_MORLA], new Random(1));
    expect(result.fighters.map((fighter) => fighter.id)).toEqual([...heroes.map((hero) => hero.id), 'morla-0']);
    expect(result.fighters[0]).toMatchObject({ name: 'Kaffeetank', isHero: true, classId: 'guardian' });
    expect(result.fighters[5]).toMatchObject({ name: 'Pilzmutter Morla', isHero: false, enemyId: 'morla', maxHealth: PILZMUTTER_MORLA.maxHealth });
  });

  it('das Leben bleibt so, wie es im Kampf war, auch wenn der Held danach aufsteigt', () => {
    const heroes = createStartGroup();
    const result = simulateBattle(heroes, [PILZMUTTER_MORLA], new Random(1));
    const before = result.fighters[0]?.maxHealth;
    heroes[0]?.addXp(5000);
    expect(heroes[0]?.getStats().maxHealth).toBeGreaterThan(before ?? 0);
    expect(result.fighters[0]?.maxHealth).toBe(before);
  });

  it('Gast-Spieler stehen mit ihrem abgeschwächten Leben drin', () => {
    const heroes = createStartGroup();
    const normal = simulateBattle(heroes, [PILZMUTTER_MORLA], new Random(1));
    const guest = simulateBattle(heroes, [PILZMUTTER_MORLA], new Random(1), { guestIds: ['funkelfee'] });
    expect(guest.fighters[4]?.maxHealth).toBeLessThan(normal.fighters[4]?.maxHealth ?? 0);
  });
});

describe('getDayBattle', () => {
  it('am Dungeon-Tag: der letzte Kampf des Laufs', () => {
    const game = Game.newSeason(1);
    game.setGroup(GROUP);
    const report = game.endDay();
    const battles = report.dungeonRun?.battles ?? [];
    const dayBattle = getDayBattle(report);
    expect(dayBattle?.battle).toBe(battles[battles.length - 1]);
    expect(dayBattle?.title).toContain('Moosgrotte');
    expect(dayBattle?.title).toContain(`${battles.length} von ${MOOSGROTTE.encounters.length}`);
  });

  it('ohne Gruppe (Training): kein Kampf', () => {
    const game = Game.newSeason(1);
    expect(getDayBattle(game.endDay())).toBeUndefined();
  });

  it('am Raid-Tag: der letzte Versuch mit dem Boss im Titel', () => {
    const report = gameOnSaturday().endDay();
    const attempts = report.raid?.attempts ?? [];
    expect(attempts.length).toBeGreaterThan(0);
    const dayBattle = getDayBattle(report);
    expect(dayBattle?.battle).toBe(attempts[attempts.length - 1]?.battle);
    expect(dayBattle?.title).toBe('Die Wolkenzitadelle · Die Sturmzwillinge');
  });
});

describe('buildSceneData', () => {
  it('baut Kämpfer mit Symbolen und Schritte aus dem Kampf', () => {
    const result = simulateBattle(createStartGroup(), [PILZMUTTER_MORLA], new Random(1));
    const { fighters, steps } = buildSceneData(result);
    expect(fighters).toHaveLength(6);
    expect(fighters[0]?.icon).toBe(TEXTS.classIcons.guardian);
    expect(fighters[5]?.icon).toBe(ENEMY_ICONS.morla);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps.some((step) => step.label === 'Schlafsporen')).toBe(true);
  });

  it('im Raid: 10 Helden samt Gästen und beide Zwillinge', () => {
    const report = gameOnSaturday().endDay();
    const dayBattle = getDayBattle(report);
    if (dayBattle === undefined) throw new Error('kein Raid-Kampf');
    const { fighters } = buildSceneData(dayBattle.battle);
    expect(fighters.filter((fighter) => fighter.isHero)).toHaveLength(10);
    expect(fighters.filter((fighter) => !fighter.isHero).map((fighter) => fighter.icon)).toEqual([ENEMY_ICONS.blitz, ENEMY_ICONS.donner]);
    expect(fighters.every((fighter) => fighter.icon !== DEFAULT_ENEMY_ICON)).toBe(true);
  });
});
