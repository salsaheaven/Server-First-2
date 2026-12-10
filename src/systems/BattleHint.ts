// „Woran es lag“: der kurze Tipp nach einem verlorenen Kampf (KONZEPT.md, Abschnitt 12).
// Diese Datei entscheidet nur, welcher Tipp passt. Die Anzeige und die Texte kommen woanders her.

import type { BattleResult } from '../core/types';
import { BATTLE_HINTS } from '../data/battleHints';

// Welcher Tipp nach einem verlorenen Kampf passt.
// counters = zu viele Mechaniken trafen, close = es war knapp, stronger = mehr Level und Item-Level helfen.
export type BattleHintId = 'counters' | 'close' | 'stronger';

// Der Tipp zu einem Kampf. Nach einem Sieg: undefined.
export function getBattleHint(result: BattleResult): BattleHintId | undefined {
  // Nach einem Sieg gibt es nichts zu erklären.
  if (result.won) {
    return undefined;
  }

  // Trafen genug Mechaniken und mehr als verhindert wurden, lag es an den Kontern.
  if (
    result.mechanicsHit >= BATTLE_HINTS.minMechanicsHit &&
    result.mechanicsHit > result.mechanicsCountered
  ) {
    return 'counters';
  }

  // Hat der Gegner kaum noch Leben, war der Kampf knapp.
  if (result.bossHealthPercent <= BATTLE_HINTS.closePercent) {
    return 'close';
  }

  // Sonst hilft vor allem mehr Level und Item-Level.
  return 'stronger';
}
