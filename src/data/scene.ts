// Zahlen für die Kampf-Szene: Tempo und Aufbau. Alle Zeiten in Millisekunden bei Tempo 1x.

// So lange dauert ein Schritt jeder Art (die Arten stehen in src/scene/playback.ts bei StepKind).
export const STEP_DURATION = {
  action: 520,
  attack: 480,
  announce: 750,
  counter: 750,
  mechanic: 850,
  tick: 320,
} as const;

// Aufbau der Szene.
export const SCENE_LAYOUT = {
  padding: 10,
  cardHeight: 52,
  gap: 8,
  maxHeroesPerColumn: 5,   // ab 6 Helden (Raid) stehen sie in 2 Spalten
  heroAreaShare: 0.55,     // so viel der Breite gehört den Helden
} as const;

// Die möglichen Tempo-Stufen.
export const SCENE_SPEEDS = [1, 2, 4] as const;
