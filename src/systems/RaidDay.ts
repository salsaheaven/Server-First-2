// RaidDay: spielt einen Raid-Tag durch (KONZEPT.md, Abschnitt 7.1).
// Der Raid kämpft vom ersten Boss, der diese Woche noch steht, bis zum ersten Wipe.
// Jeder Versuch wird im Raid-Fortschritt eingetragen; ein Wipe deckt eine Mechanik auf.

import type { Random } from '../core/Random';
import type { RaidAttempt, RaidBossData, RaidData, RaidDayResult, RaidGuestView, TacticData } from '../core/types';
import { RAID_XP } from '../data/raids';
import { GENERAL_TACTICS } from '../data/tactics';
import type { Hero } from './Hero';
import { buildRaidLineup } from './RaidLineup';
import type { RaidProgress } from './RaidProgress';
import { simulateBattle } from './combat/CombatSimulator';

// Alles, was ein Raid-Tag braucht (gebündelt, damit der Aufruf kurz bleibt).
export interface RaidDayInput {
  heroes: readonly Hero[];       // der ganze Kader
  raid: RaidData;
  progress: RaidProgress;        // wird verändert: Versuche, Bestwerte, aufgedeckte Mechaniken, gelegte Bosse
  tacticId: string | undefined;  // gewählte Taktik für den ersten Boss des Tages (undefined: keine)
  random: Random;
}

// Sucht einen Boss im Raid. Eine unbekannte id ist ein Programmierfehler.
export function getRaidBoss(raid: RaidData, bossId: string): RaidBossData {
  const boss = raid.bosses.find((entry) => entry.id === bossId);
  if (boss === undefined) {
    throw new Error(`RaidDay: Unbekannter Boss "${bossId}".`);
  }
  return boss;
}

// Alle Mechaniken eines Bosses in fester Reihenfolge, jede nur einmal:
// erst die Mechaniken der Gegner, dann ihr Bund (z.B. „Sturmbund“).
export function getBossMechanics(boss: RaidBossData): { id: string; name: string }[] {
  const result: { id: string; name: string }[] = [];
  const add = (id: string, name: string): void => {
    if (!result.some((entry) => entry.id === id)) {
      result.push({ id, name });
    }
  };
  for (const enemy of boss.enemies) {
    for (const mechanic of enemy.mechanics) add(mechanic.id, mechanic.name);
  }
  for (const enemy of boss.enemies) {
    if (enemy.bond !== undefined) add(enemy.bond.id, enemy.bond.name);
  }
  return result;
}

// Die wählbaren Taktiken für einen Boss: die allgemeinen, die Boss-eigene erst nach einem Wipe.
export function getAvailableTactics(boss: RaidBossData, wipes: number): TacticData[] {
  return wipes > 0 ? [...GENERAL_TACTICS, boss.bossTactic] : [...GENERAL_TACTICS];
}

// Sucht die gewählte Taktik. Eine Taktik, die es für diesen Boss (noch) nicht gibt, ist ein Programmierfehler.
function findTactic(boss: RaidBossData, wipes: number, tacticId: string | undefined): TacticData | undefined {
  if (tacticId === undefined) return undefined;
  const tactic = getAvailableTactics(boss, wipes).find((entry) => entry.id === tacticId);
  if (tactic === undefined) {
    throw new Error(`RaidDay: Taktik "${tacticId}" ist bei "${boss.id}" nicht wählbar.`);
  }
  return tactic;
}

// Spielt den Raid-Tag und liefert das Ergebnis. Die eigenen Helden bekommen hier noch keine EP und keine Beute;
// das erledigt Game mit xpPerHero und killedBossIds.
export function runRaidDay(input: RaidDayInput): RaidDayResult {
  const lineup = buildRaidLineup(input.heroes);
  const guests: RaidGuestView[] = lineup.fighters
    .filter((hero) => lineup.guestIds.includes(hero.id))
    .map((hero) => ({ id: hero.id, name: hero.name, classId: hero.classId }));

  const attempts: RaidAttempt[] = [];
  const killedBossIds: string[] = [];
  let bossId = input.progress.getFirstAliveBossId();

  while (bossId !== undefined) {
    const boss = getRaidBoss(input.raid, bossId);
    // Die gewählte Taktik gilt für den ersten Boss des Tages.
    const tacticId = attempts.length === 0 ? input.tacticId : undefined;
    const tactic = findTactic(boss, input.progress.getWipes(bossId), tacticId);
    const bestBefore = input.progress.getBestHealthPercent(bossId);

    const battle = simulateBattle(lineup.fighters, boss.enemies, input.random, { guestIds: lineup.guestIds, tactic });
    const bossHealthPercent = battle.won ? 0 : battle.bossHealthPercent;
    const mechanicIds = getBossMechanics(boss).map((entry) => entry.id);
    const revealedMechanicId = input.progress.recordAttempt(bossId, battle.won, bossHealthPercent, mechanicIds);

    attempts.push({
      bossId, tacticId: tactic?.id, battle, won: battle.won, bossHealthPercent, bestHealthPercentBefore: bestBefore, revealedMechanicId,
    });
    if (!battle.won) break;
    killedBossIds.push(bossId);
    bossId = input.progress.getFirstAliveBossId();
  }

  const xpPerHero = attempts.length === 0 ? 0 : RAID_XP.perAttempt + killedBossIds.length * RAID_XP.killBonus;
  return {
    attempts,
    fighterIds: lineup.fighters.map((hero) => hero.id),
    guests,
    benchIds: lineup.benchIds,
    xpPerHero,
    killedBossIds,
  };
}
