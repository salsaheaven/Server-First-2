// Typen für den Spielzustand von Game: was gespeichert wird und woraus ein laufendes Spiel besteht.
// Stehen in einer eigenen Datei, damit Game.ts kurz und lesbar bleibt.

import type { GroupAssignment } from './types';
import type { Random, RandomSaveData } from './Random';
import type { ApplicantPool, ApplicantPoolSaveData } from '../systems/ApplicantPool';
import type { Hero, HeroSaveData } from '../systems/Hero';
import type { LootSaveData, LootSystem } from '../systems/LootSystem';
import type { RaidSeason, RaidSeasonSaveData } from '../systems/RaidSeason';
import type { RivalLeague, RivalLeagueSaveData } from '../systems/RivalLeague';

// So wird ein Spielstand gespeichert und wieder geladen.
export interface GameSaveData {
  day: number;
  heroes: HeroSaveData[];
  group?: GroupAssignment;
  loot: LootSaveData;
  random: RandomSaveData;
  chestCount: number;   // so viele Kisten wurden schon geöffnet (für eindeutige Item-ids)
  raid: RaidSeasonSaveData;
  clearedDungeonIds: string[];   // Dungeons, deren Boss schon einmal gelegt wurde
  applicants: ApplicantPoolSaveData;   // Bewerber dieser Woche, die noch nicht aufgenommen sind
  rivals: RivalLeagueSaveData;         // Rivalen-Gilden und alle ersten Boss-Kills
}

// Der Zustand, aus dem ein Game besteht (gebündelt, damit der Konstruktor kurz bleibt).
export interface GameState {
  day: number;
  heroes: Hero[];
  group: GroupAssignment | undefined;
  loot: LootSystem;
  random: Random;
  chestCount: number;
  raid: RaidSeason;
  clearedDungeonIds: string[];
  applicants: ApplicantPool;
  rivals: RivalLeague;
}
