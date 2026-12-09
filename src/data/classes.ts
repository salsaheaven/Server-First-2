// Die 8 Klassen mit Rolle, Konter, Grundwerten und ihren 3 Fähigkeiten.
// Alle Zahlen sind Startwerte fürs Balancing (siehe KONZEPT.md, Abschnitt 4.2).
//
// So liest man eine Fähigkeit:
// power = Vielfaches der Kraft (bei shield: Anteil weniger Schaden), cooldown = Abklingzeit in Runden,
// duration = Wirkdauer in Runden (Schild bzw. Heilung über Zeit).

import type { ClassData } from '../core/types';

export const CLASSES: readonly ClassData[] = [
  {
    id: 'guardian', name: 'Wächter', role: 'tank', range: 'melee', counter: 'interrupt',
    baseStats: { health: 160, power: 10, armor: 30 },
    growthPerLevel: { health: 16, power: 1, armor: 3 },
    abilities: [
      { id: 'shieldBash', name: 'Schildschlag', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'bulwark', name: 'Bollwerk', kind: 'strong', effect: 'shield', target: 'self', power: 0.4, cooldown: 5, duration: 2 },
      { id: 'shieldPush', name: 'Schildstoß', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.5, cooldown: 3, counter: 'interrupt' },
    ],
  },
  {
    id: 'bearwarden', name: 'Bärenhüter', role: 'tank', range: 'melee', counter: 'breakArmor',
    baseStats: { health: 190, power: 9, armor: 22 },
    growthPerLevel: { health: 19, power: 1, armor: 2 },
    abilities: [
      { id: 'pawStrike', name: 'Prankenhieb', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'thickFur', name: 'Dickes Fell', kind: 'strong', effect: 'heal', target: 'self', power: 3.0, cooldown: 4 },
      { id: 'pawBreaker', name: 'Tatzenbrecher', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.6, cooldown: 3, counter: 'breakArmor' },
    ],
  },
  {
    id: 'priestess', name: 'Priesterin', role: 'healer', range: 'ranged', counter: 'cleanse',
    baseStats: { health: 100, power: 14, armor: 8 },
    growthPerLevel: { health: 9, power: 1.4, armor: 1 },
    abilities: [
      { id: 'lightSpark', name: 'Lichtfunke', kind: 'basic', effect: 'heal', target: 'ally', power: 1.6, cooldown: 0 },
      { id: 'blessingCircle', name: 'Segenskreis', kind: 'strong', effect: 'heal', target: 'allAllies', power: 1.0, cooldown: 4 },
      { id: 'purify', name: 'Läuterung', kind: 'counter', effect: 'heal', target: 'ally', power: 0.8, cooldown: 3, counter: 'cleanse' },
    ],
  },
  {
    id: 'shaman', name: 'Schamane', role: 'healer', range: 'ranged', counter: 'calm',
    baseStats: { health: 105, power: 13, armor: 10 },
    growthPerLevel: { health: 10, power: 1.3, armor: 1 },
    abilities: [
      { id: 'springWater', name: 'Quellwasser', kind: 'basic', effect: 'heal', target: 'ally', power: 1.4, cooldown: 0 },
      { id: 'gentleRain', name: 'Sanfter Regen', kind: 'strong', effect: 'heal', target: 'allAllies', power: 0.5, cooldown: 4, duration: 3 },
      { id: 'calmingDrum', name: 'Ruhetrommel', kind: 'counter', effect: 'heal', target: 'allAllies', power: 0.3, cooldown: 3, counter: 'calm' },
    ],
  },
  {
    id: 'rogue', name: 'Schurke', role: 'damage', range: 'melee', counter: 'interrupt',
    baseStats: { health: 110, power: 16, armor: 12 },
    growthPerLevel: { health: 10, power: 1.6, armor: 1 },
    abilities: [
      { id: 'daggerStab', name: 'Dolchstich', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'shadowSwirl', name: 'Schattenwirbel', kind: 'strong', effect: 'damage', target: 'enemy', power: 2.5, cooldown: 3 },
      { id: 'kneeKick', name: 'Kniekehlentritt', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.6, cooldown: 3, counter: 'interrupt' },
    ],
  },
  {
    id: 'berserker', name: 'Berserker', role: 'damage', range: 'melee', counter: 'breakArmor',
    baseStats: { health: 120, power: 15, armor: 14 },
    growthPerLevel: { health: 11, power: 1.5, armor: 1 },
    abilities: [
      { id: 'axeBlow', name: 'Axthieb', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'whirlwind', name: 'Wirbelsturm', kind: 'strong', effect: 'damage', target: 'allEnemies', power: 1.2, cooldown: 3 },
      { id: 'armorSplitter', name: 'Rüstungsspalter', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.7, cooldown: 3, counter: 'breakArmor' },
    ],
  },
  {
    id: 'mage', name: 'Magier', role: 'damage', range: 'ranged', counter: 'cleanse',
    baseStats: { health: 90, power: 17, armor: 6 },
    growthPerLevel: { health: 8, power: 1.7, armor: 0.5 },
    abilities: [
      { id: 'fireball', name: 'Feuerball', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'meteor', name: 'Meteor', kind: 'strong', effect: 'damage', target: 'enemy', power: 3.5, cooldown: 5 },
      { id: 'banishCircle', name: 'Bannkreis', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.5, cooldown: 3, counter: 'cleanse' },
    ],
  },
  {
    id: 'huntress', name: 'Jägerin', role: 'damage', range: 'ranged', counter: 'calm',
    baseStats: { health: 95, power: 16, armor: 8 },
    growthPerLevel: { health: 9, power: 1.6, armor: 1 },
    abilities: [
      { id: 'arrowShot', name: 'Pfeilschuss', kind: 'basic', effect: 'damage', target: 'enemy', power: 1.0, cooldown: 0 },
      { id: 'arrowRain', name: 'Pfeilhagel', kind: 'strong', effect: 'damage', target: 'allEnemies', power: 1.1, cooldown: 3 },
      { id: 'calmingArrow', name: 'Beruhigungspfeil', kind: 'counter', effect: 'damage', target: 'enemy', power: 0.6, cooldown: 3, counter: 'calm' },
    ],
  },
];
