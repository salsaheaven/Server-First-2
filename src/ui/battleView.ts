// battleView: bereitet den Kampf des Tages für die Kampf-Szene vor (KONZEPT.md, Abschnitte 2 und 11).
// Gezeigt wird der Kampf, der den Tag entschieden hat: im Dungeon der letzte Kampf, im Raid der letzte Versuch.
// Reine Umrechnung ohne Grafik, damit sie getestet werden kann. Die Szene selbst steht in src/scene/.

import type { BattleFighter, BattleResult, DayReport, EnemyData } from '../core/types';
import { CLASSES } from '../data/classes';
import { COUNTERS } from '../data/counters';
import { DUNGEONS } from '../data/dungeons';
import { WOLKENZITADELLE } from '../data/raids';
import { DEFAULT_ENEMY_ICON, ENEMY_ICONS } from '../data/scene';
import { TEXTS } from '../data/texts';
import { buildPlayback, type PlaybackStep, type SceneFighter } from '../scene/playback';
import { fillText, getRaidBossName } from './views';

// Der Kampf des Tages mit seiner Überschrift.
export interface DayBattle {
  title: string;
  battle: BattleResult;
}

// Findet den Kampf, der den Tag entschieden hat. Ohne Kampf (Training, alle Bosse liegen): undefined.
export function getDayBattle(report: DayReport): DayBattle | undefined {
  const attempts = report.raid?.attempts ?? [];
  const lastAttempt = attempts[attempts.length - 1];
  if (lastAttempt !== undefined) {
    const title = fillText(TEXTS.battle.raidTitle, { raid: WOLKENZITADELLE.name, boss: getRaidBossName(lastAttempt.bossId) });
    return { title, battle: lastAttempt.battle };
  }

  const run = report.dungeonRun;
  const lastBattle = run?.battles[run.battles.length - 1];
  if (run === undefined || lastBattle === undefined) {
    return undefined;
  }
  const dungeon = DUNGEONS.find((entry) => entry.id === run.dungeonId);
  const title = fillText(TEXTS.battle.dungeonTitle, {
    dungeon: dungeon?.name ?? run.dungeonId,
    number: run.battles.length,
    total: dungeon?.encounters.length ?? run.battles.length,
  });
  return { title, battle: lastBattle };
}

// Baut aus einem Kampf die Kämpfer und Schritte für die Szene.
export function buildSceneData(battle: BattleResult): { fighters: SceneFighter[]; steps: PlaybackStep[] } {
  const fighters = battle.fighters.map((fighter) => toSceneFighter(fighter));
  return { fighters, steps: buildPlayback(battle, fighters, getDisplayNames()) };
}

// Ein Kämpfer, wie die Szene ihn braucht: mit Symbol.
function toSceneFighter(fighter: BattleFighter): SceneFighter {
  const icon = fighter.isHero
    ? (fighter.classId !== undefined ? TEXTS.classIcons[fighter.classId] : DEFAULT_ENEMY_ICON)
    : (ENEMY_ICONS[fighter.enemyId ?? ''] ?? DEFAULT_ENEMY_ICON);
  return { id: fighter.id, name: fighter.name, icon, isHero: fighter.isHero, maxHealth: fighter.maxHealth };
}

// Anzeigenamen für Fähigkeiten, Mechaniken und Konter (die Grundangriffe bleiben ohne Ansage).
function getDisplayNames(): Record<string, string> {
  const names: Record<string, string> = {};
  for (const classData of CLASSES) {
    for (const ability of classData.abilities) {
      if (ability.kind !== 'basic') names[ability.id] = ability.name;
    }
  }
  for (const enemy of getAllEnemies()) {
    for (const mechanic of enemy.mechanics) names[mechanic.id] = mechanic.name;
  }
  for (const counter of COUNTERS) {
    names[counter.id] = counter.name;
  }
  return names;
}

// Alle Gegner aus Dungeons und Raid.
function getAllEnemies(): EnemyData[] {
  const enemies: EnemyData[] = [];
  for (const dungeon of DUNGEONS) {
    for (const encounter of dungeon.encounters) enemies.push(...encounter);
  }
  for (const boss of WOLKENZITADELLE.bosses) {
    enemies.push(...boss.enemies);
  }
  return enemies;
}
