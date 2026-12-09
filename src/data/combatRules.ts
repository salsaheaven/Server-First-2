// Feste Regeln und Zahlen für den Kampf (siehe KONZEPT.md und tests/CombatSimulator.test.ts).
// Alle Zahlen sind Startwerte fürs Balancing.

export const COMBAT_RULES = {
  maxRounds: 30,                 // danach wird der Gegner wütend: der Kampf ist verloren
  armorConstant: 100,            // Schaden × (1 − Rüstung / (Rüstung + armorConstant))
  critMultiplier: 2,             // kritischer Treffer bzw. kritische Heilung
  enemyAttackPower: 1.0,         // normaler Angriff eines Gegners: Kraft × diese Zahl
  tankShieldBelowHealth: 0.6,    // Schild (shield, self) erst, wenn der Held unter 60 % Leben hat
  selfHealBelowHealth: 0.5,      // Selbstheilung (heal, self) erst unter 50 % Leben
  groupHealBelowHealth: 0.7,     // Gruppenheilung (heal, allAllies) erst, wenn ...
  groupHealMinAllies: 2,         // ... mindestens so viele lebende Verbündete unter 70 % Leben haben
  guestStrength: 0.7,            // Gast-Spieler haben 70 % der Werte (Leben, Kraft, Rüstung) und keinen Konter
} as const;
