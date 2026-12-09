// Prüft, dass die Klassen-Daten zu den Regeln im Konzept passen.
import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/data/classes';
import { COUNTERS } from '../src/data/counters';

describe('Klassen-Daten', () => {
  it('hat 8 Klassen: 2 Tanks, 2 Heiler, 4 Schaden', () => {
    expect(CLASSES.length).toBe(8);
    expect(CLASSES.filter((c) => c.role === 'tank').length).toBe(2);
    expect(CLASSES.filter((c) => c.role === 'healer').length).toBe(2);
    expect(CLASSES.filter((c) => c.role === 'damage').length).toBe(4);
  });

  it('jede Klasse hat Grundfähigkeit, starke Fähigkeit und Konter in dieser Reihenfolge', () => {
    for (const heroClass of CLASSES) {
      expect(heroClass.abilities.map((a) => a.kind)).toEqual(['basic', 'strong', 'counter']);
      expect(heroClass.abilities[2].counter).toBe(heroClass.counter);
      expect(heroClass.abilities[0].cooldown).toBe(0);
    }
  });

  it('jeder Konter hat genau 2 Klassen: eine Tank/Heiler-Klasse und eine Schadens-Klasse', () => {
    for (const counter of COUNTERS) {
      const classes = CLASSES.filter((c) => c.counter === counter.id);
      expect(classes.length).toBe(2);
      expect(classes.filter((c) => c.role === 'damage').length).toBe(1);
    }
  });

  it('alle ids sind eindeutig', () => {
    const classIds = CLASSES.map((c) => c.id);
    expect(new Set(classIds).size).toBe(classIds.length);
    const abilityIds = CLASSES.flatMap((c) => c.abilities.map((a) => a.id));
    expect(new Set(abilityIds).size).toBe(abilityIds.length);
  });
});
