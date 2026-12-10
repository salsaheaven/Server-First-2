// Zahlen für „Woran es lag“: der kurze Tipp nach einem verlorenen Kampf (KONZEPT.md, Abschnitt 12).
// Die Regeln dazu stehen in src/systems/BattleHint.ts, die Texte in src/data/texts.ts (battle.hints).

export const BATTLE_HINTS = {
  minMechanicsHit: 2,   // ab so vielen nicht verhinderten Mechaniken lag es an den Kontern
  closePercent: 25,     // hat der Gegner höchstens noch so viel Leben (in Prozent), war es knapp
} as const;
