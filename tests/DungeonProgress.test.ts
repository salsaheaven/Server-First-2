// Tests für das Freischalten der Dungeons im Spiel (Game, KONZEPT.md Abschnitt 6) und die Dungeon-Ansicht.
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import { START_GROUP } from '../src/data/startGroup';
import { toDungeonViews } from '../src/ui/views';

const HERO_IDS = START_GROUP.map((entry) => entry.id);
const MOOS = { heroIds: HERO_IDS, dungeonId: 'moosgrotte' };
const FOREST = { heroIds: HERO_IDS, dungeonId: 'fluesterwald' };

// Spielt Dungeon-Tage in der Moosgrotte, bis Morla zum ersten Mal fällt, und liefert den Bericht dieses Tages.
function playUntilMorlaDown(game: Game): ReturnType<Game['endDay']> {
  game.setGroup(MOOS);
  for (let day = 1; day <= 5; day++) {
    const report = game.endDay();
    if (report.dungeonRun?.bossDefeated) return report;
  }
  throw new Error('Morla ist in 5 Tagen nicht gefallen');
}

describe('Dungeons freischalten im Spiel', () => {
  it('zu Saisonbeginn ist nur die Moosgrotte offen, der Flüsterwald ist gesperrt', () => {
    const game = Game.newSeason(1);
    expect(game.getUnlockedDungeonIds()).toEqual(['moosgrotte']);
    expect(game.checkGroup(FOREST)).toBe('lockedDungeon');
    expect(() => game.setGroup(FOREST)).toThrow();
  });

  it('fällt Morla, geht der Flüsterwald auf und steht im Tagesbericht', () => {
    const game = Game.newSeason(1);
    const report = playUntilMorlaDown(game);
    expect(report.unlockedDungeonId).toBe('fluesterwald');
    expect(game.getUnlockedDungeonIds()).toEqual(['moosgrotte', 'fluesterwald']);
    expect(game.checkGroup(FOREST)).toBeUndefined();
  });

  it('der Tagesbericht meldet einen Dungeon nur einmal', () => {
    const game = Game.newSeason(1);
    playUntilMorlaDown(game);
    const next = game.endDay();
    expect(next.unlockedDungeonId).toBeUndefined();
  });

  it('ohne Boss-Kill öffnet sich nichts', () => {
    const game = Game.newSeason(1);
    const report = game.endDay();  // ohne Gruppe: Training
    expect(report.unlockedDungeonId).toBeUndefined();
    expect(game.getUnlockedDungeonIds()).toEqual(['moosgrotte']);
  });

  it('die offenen Dungeons überstehen Speichern und Laden', () => {
    const game = Game.newSeason(1);
    playUntilMorlaDown(game);
    const loaded = Game.fromSaveData(JSON.parse(JSON.stringify(game.toSaveData())) as GameSaveData);
    expect(loaded.getUnlockedDungeonIds()).toEqual(['moosgrotte', 'fluesterwald']);
    expect(loaded.toSaveData()).toEqual(game.toSaveData());
  });
});

describe('toDungeonViews', () => {
  it('zeigt alle Dungeons; gesperrte sagen, welcher Boss sie öffnet', () => {
    const views = toDungeonViews(['moosgrotte']);
    expect(views.map((view) => view.id)).toEqual(['moosgrotte', 'fluesterwald']);
    expect(views[0]).toMatchObject({ name: 'Die Moosgrotte', levels: 'Level 1–5', unlocked: true, lockedHint: undefined });
    expect(views[1]).toMatchObject({ name: 'Der Flüsterwald', levels: 'Level 5–10', unlocked: false, lockedHint: 'Offen, sobald Pilzmutter Morla einmal gelegt ist' });
  });

  it('offene Dungeons haben keinen Hinweis', () => {
    expect(toDungeonViews(['moosgrotte', 'fluesterwald']).every((view) => view.unlocked && view.lockedHint === undefined)).toBe(true);
  });
});
