// Tests für Ticket #24: Spielstand speichern und laden.
import { describe, expect, it } from 'vitest';
import { Game } from '../src/core/Game';
import { SaveManager, type KeyValueStore } from '../src/core/SaveManager';
import { SAVE_KEY, SAVE_VERSION } from '../src/data/save';
import { START_GROUP } from '../src/data/startGroup';

// Ein Speicher im Arbeitsspeicher, wie localStorage.
function makeStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
    removeItem: (key) => { data.delete(key); },
  };
}

// Ein Spiel nach ein paar Tagen.
function playedGame(): Game {
  const game = Game.newSeason(3);
  game.setGroup({ heroIds: START_GROUP.map((entry) => entry.id), dungeonId: 'moosgrotte' });
  for (let day = 1; day <= 4; day++) game.endDay();
  return game;
}

describe('SaveManager', () => {
  it('findet ohne Spielstand nichts', () => {
    const saves = new SaveManager(makeStore());
    expect(saves.hasSave()).toBe(false);
    expect(saves.load()).toBeUndefined();
  });

  it('lädt genau den Spielstand, der gespeichert wurde, und spielt gleich weiter', () => {
    const saves = new SaveManager(makeStore());
    const game = playedGame();
    saves.save(game);
    expect(saves.hasSave()).toBe(true);
    const loaded = saves.load();
    expect(loaded?.toSaveData()).toEqual(game.toSaveData());
    expect(loaded?.endDay()).toEqual(game.endDay());
  });

  it('speichert die Version mit', () => {
    const store = makeStore();
    new SaveManager(store).save(playedGame());
    const file = JSON.parse(store.data.get(SAVE_KEY) ?? '{}') as { version: number };
    expect(file.version).toBe(SAVE_VERSION);
  });

  it('lädt keinen Spielstand mit alter Version und keinen kaputten', () => {
    const store = makeStore();
    const saves = new SaveManager(store);
    store.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION - 1, game: playedGame().toSaveData() }));
    expect(saves.load()).toBeUndefined();
    store.setItem(SAVE_KEY, '{kaputt');
    expect(saves.load()).toBeUndefined();
  });

  it('löscht den Spielstand', () => {
    const saves = new SaveManager(makeStore());
    saves.save(playedGame());
    saves.clear();
    expect(saves.hasSave()).toBe(false);
    expect(saves.load()).toBeUndefined();
  });
});
