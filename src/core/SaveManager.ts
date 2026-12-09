// SaveManager: speichert den Spielstand und lädt ihn wieder (KONZEPT.md, Abschnitt 12).
// Wo gespeichert wird, gibt die Oberfläche von außen vor (im Browser: localStorage).
// So kennt die Logik weder window noch localStorage und lässt sich mit einem Test-Speicher prüfen.

import { Game, type GameSaveData } from './Game';
import { SAVE_KEY, SAVE_VERSION } from '../data/save';

// Ein einfacher Speicher für Texte unter einem Namen (localStorage erfüllt das schon).
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

// So sieht der gespeicherte Text aus: Version plus Spielstand.
interface SaveFile {
  version: number;
  game: GameSaveData;
}

export class SaveManager {
  private readonly store: KeyValueStore;

  // Legt einen SaveManager für den angegebenen Speicher an.
  constructor(store: KeyValueStore) {
    this.store = store;
  }

  // Speichert den Spielstand (überschreibt den alten).
  save(game: Game): void {
    const file: SaveFile = { version: SAVE_VERSION, game: game.toSaveData() };
    this.store.setItem(SAVE_KEY, JSON.stringify(file));
  }

  // Lädt den Spielstand. Gibt undefined zurück, wenn keiner da ist, er kaputt ist oder eine alte Version hat.
  load(): Game | undefined {
    const text = this.store.getItem(SAVE_KEY);
    if (text === null) {
      return undefined;
    }
    try {
      const file: SaveFile = JSON.parse(text);
      if (file.version !== SAVE_VERSION) {
        return undefined;
      }
      return Game.fromSaveData(file.game);
    } catch {
      return undefined;
    }
  }

  // Gibt es einen gespeicherten Spielstand?
  hasSave(): boolean {
    return this.store.getItem(SAVE_KEY) !== null;
  }

  // Löscht den gespeicherten Spielstand.
  clear(): void {
    this.store.removeItem(SAVE_KEY);
  }
}
