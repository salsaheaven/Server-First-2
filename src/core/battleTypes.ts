// Typen rund um ein Kampf-Ergebnis, die nicht mehr in types.ts passen.
// Werden über src/core/types.ts mit angeboten, damit alle Typen an einem Ort importiert werden können.

import type { ClassId } from './types';

// Ein Kämpfer, wie er zu Beginn des Kampfes war (für Szene und Kampfbericht).
// Helden steigen nach dem Tag auf; hier bleibt ihr Leben so, wie es im Kampf war.
export interface BattleFighter {
  id: string;            // wie in den Ereignissen: Helden-id bzw. "<Gegner-id>-<Position>"
  name: string;
  isHero: boolean;
  maxHealth: number;     // Leben zu Kampfbeginn (Gast-Spieler schon abgeschwächt)
  classId?: ClassId;     // nur bei Helden
  enemyId?: string;      // nur bei Gegnern: id aus den Gegner-Daten
}
