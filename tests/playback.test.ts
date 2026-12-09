// Tests für Ticket #33: Kampf-Ereignisse werden zu Schritten der Kampf-Szene.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { BattleResult, ClassId, EnemyData } from '../src/core/types';
import { PILZMUTTER_MORLA } from '../src/data/enemies';
import { Hero } from '../src/systems/Hero';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';
import { buildPlayback, type SceneFighter } from '../src/scene/playback';

const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];
const NAMES = { schlafsporen: 'Schlafsporen', interrupt: 'Unterbrechen', meteor: 'Meteor' };

// Ein Kampf der Startgruppe gegen einen Gegner, samt Kämpfern für die Szene.
function fight(enemy: EnemyData, seed: number, classIds: ClassId[] = START_GROUP): { result: BattleResult; fighters: SceneFighter[] } {
  const heroes = classIds.map((classId, index) => new Hero({ id: `held-${index}`, name: `Held ${index}`, classId, rarity: 'green' }));
  const result = simulateBattle(heroes, [enemy], new Random(seed));
  const fighters: SceneFighter[] = [
    ...heroes.map((hero) => ({ id: hero.id, name: hero.name, icon: '🙂', isHero: true, maxHealth: hero.getStats().maxHealth })),
    { id: `${enemy.id}-0`, name: enemy.name, icon: '🍄', isHero: false, maxHealth: enemy.maxHealth },
  ];
  return { result, fighters };
}

describe('buildPlayback', () => {
  it('endet mit genau dem Lebensstand des Kampfes', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 1);
    const steps = buildPlayback(result, fighters, NAMES);
    const last = steps[steps.length - 1];
    expect(last).toBeDefined();
    const alive = fighters.filter((fighter) => fighter.isHero && (last?.health[fighter.id] ?? 0) > 0.0001).map((fighter) => fighter.id);
    expect(alive).toEqual(result.survivorIds);
    const boss = (last?.health['morla-0'] ?? 0) / PILZMUTTER_MORLA.maxHealth;
    expect(Math.floor(Math.max(0, boss) * 100 + 1e-9)).toBe(result.bossHealthPercent);
  });

  it('zeigt jeden Schaden und jede Heilung genau einmal', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 2);
    const steps = buildPlayback(result, fighters, NAMES);
    const count = (type: 'damage' | 'heal'): number => result.events.filter((event) => event.type === type).length;
    expect(steps.flatMap((step) => step.hits).filter((hit) => hit.kind === 'damage').length).toBe(count('damage'));
    expect(steps.flatMap((step) => step.hits).filter((hit) => hit.kind === 'heal').length).toBe(count('heal'));
    const deaths = result.events.filter((event) => event.type === 'death').length;
    expect(steps.flatMap((step) => step.deaths).length).toBe(deaths);
  });

  it('läuft Runde für Runde vorwärts', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 3);
    const rounds = buildPlayback(result, fighters, NAMES).map((step) => step.round);
    expect([...rounds].sort((a, b) => a - b)).toEqual(rounds);
  });

  it('kündigt Mechaniken an und zeigt den Konter mit Namen', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 4);
    const steps = buildPlayback(result, fighters, NAMES);
    const announce = steps.find((step) => step.kind === 'announce');
    expect(announce?.actorId).toBe('morla-0');
    expect(announce?.label).toBe('Schlafsporen');
    const counter = steps.find((step) => step.kind === 'counter');
    expect(counter?.label).toBe('Unterbrechen');
    expect(counter?.actorId.startsWith('held-')).toBe(true);
  });

  it('zeigt eine treffende Mechanik mit Namen, wenn niemand kontert', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 5, ['bearwarden', 'priestess', 'berserker', 'mage', 'huntress']);
    const steps = buildPlayback(result, fighters, NAMES);
    const hit = steps.find((step) => step.kind === 'mechanic');
    expect(hit?.label).toBe('Schlafsporen');
    expect(hit?.hits.length).toBeGreaterThan(1);
  });

  it('macht aus Gegner-Angriffen eigene Schritte', () => {
    const { result, fighters } = fight(PILZMUTTER_MORLA, 6);
    const attack = buildPlayback(result, fighters, NAMES).find((step) => step.kind === 'attack');
    expect(attack?.actorId).toBe('morla-0');
    expect(attack?.hits[0]?.kind).toBe('damage');
  });
});
