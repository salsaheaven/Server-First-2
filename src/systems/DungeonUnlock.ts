// Freischalten der Dungeons (KONZEPT.md, Abschnitt 6):
// Ein Dungeon geht auf, sobald der Boss des direkt vorigen Dungeons einmal gelegt wurde.
// Der erste Dungeon ist immer offen. Sobald ein Dungeon zu ist, sind auch alle danach zu.
import type { DungeonData } from '../core/types';

// Die offenen Dungeons in ihrer Reihenfolge.
// clearedIds enthält die ids der Dungeons, deren Boss schon einmal gelegt wurde.
export function getUnlockedDungeons(
  dungeons: readonly DungeonData[],
  clearedIds: readonly string[],
): DungeonData[] {
  const unlocked: DungeonData[] = [];
  let previous: DungeonData | undefined;

  // Wir gehen die Dungeons der Reihe nach durch. Der erste ist immer offen.
  // Jeder weitere ist nur offen, wenn der direkt vorige offen ist und gelegt wurde.
  for (const dungeon of dungeons) {
    if (previous === undefined) {
      unlocked.push(dungeon);
      previous = dungeon;
      continue;
    }

    const previousIsUnlocked = unlocked.includes(previous);
    const previousIsCleared = clearedIds.includes(previous.id);

    if (!previousIsUnlocked || !previousIsCleared) {
      // Ist dieser Dungeon zu, bleiben auch alle folgenden zu.
      break;
    }

    unlocked.push(dungeon);
    previous = dungeon;
  }

  return unlocked;
}

// Ist dieser Dungeon offen? Unbekannte ids sind nie offen.
export function isDungeonUnlocked(
  dungeons: readonly DungeonData[],
  clearedIds: readonly string[],
  dungeonId: string,
): boolean {
  const unlocked = getUnlockedDungeons(dungeons, clearedIds);
  return unlocked.some((dungeon) => dungeon.id === dungeonId);
}
