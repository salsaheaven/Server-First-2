// Tests für Random: gleicher Startwert = gleiche Zahlen, Grenzen werden eingehalten, Speichern klappt.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';

describe('Random', () => {
  it('liefert mit demselben Startwert dieselben Zahlen', () => {
    const a = new Random(42);
    const b = new Random(42);
    for (let i = 0; i < 10; i++) {
      expect(a.next()).toBe(b.next());
    }
  });

  it('bleibt bei next() zwischen 0 und 1', () => {
    const random = new Random(7);
    for (let i = 0; i < 1000; i++) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('hält bei int() beide Grenzen ein und trifft sie auch', () => {
    const random = new Random(1);
    const seen = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const value = random.int(1, 3);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(3);
      seen.add(value);
    }
    expect(seen.size).toBe(3);
  });

  it('macht nach dem Laden genau so weiter', () => {
    const original = new Random(123);
    original.next();
    const copy = Random.fromSaveData(original.toSaveData());
    expect(copy.next()).toBe(original.next());
  });

  it('wirft einen Fehler bei pick() mit leerer Liste', () => {
    expect(() => new Random(1).pick([])).toThrow();
  });
});
