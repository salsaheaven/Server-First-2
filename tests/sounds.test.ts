// Tests für die Klang-Daten (src/data/sounds.ts): Die Zahlen müssen hörbar und leise genug sein.

import { describe, expect, it } from 'vitest';
import { SOUNDS, SOUND_SETTINGS, type SoundId } from '../src/data/sounds';

const ALL_SOUNDS: SoundId[] = ['click', 'chest', 'levelUp', 'kill', 'wipe'];

describe('SOUNDS', () => {
  it('jeder Klang hat mindestens einen Ton und eine leise Lautstärke', () => {
    for (const id of ALL_SOUNDS) {
      const sound = SOUNDS[id];
      expect(sound.tones.length).toBeGreaterThan(0);
      expect(sound.volume).toBeGreaterThan(0);
      expect(sound.volume).toBeLessThanOrEqual(0.3);
    }
  });

  it('alle Töne sind hörbar und dauern nicht ewig', () => {
    for (const id of ALL_SOUNDS) {
      for (const tone of SOUNDS[id].tones) {
        expect(tone.frequency).toBeGreaterThanOrEqual(100);
        expect(tone.frequency).toBeLessThanOrEqual(4000);
        expect(tone.startMs).toBeGreaterThanOrEqual(0);
        expect(tone.durationMs).toBeGreaterThan(0);
        expect(tone.startMs + tone.durationMs).toBeLessThanOrEqual(2000);
      }
    }
  });

  it('weiche Ein- und Ausblendung', () => {
    expect(SOUND_SETTINGS.attackMs).toBeGreaterThan(0);
    expect(SOUND_SETTINGS.releaseMs).toBeGreaterThan(SOUND_SETTINGS.attackMs);
  });
});
