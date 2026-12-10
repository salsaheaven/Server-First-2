// Die Klänge des Spiels (KONZEPT.md, Abschnitt 11: weiche Sounds, Fanfare beim Level-Up und Kill).
// Vorerst keine Sound-Dateien: Jeder Klang ist eine kleine Folge weicher Töne, die der Browser selbst erzeugt
// (src/ui/sound.ts). Hier stehen nur die Zahlen: Tonhöhe in Hertz, Beginn und Dauer in Millisekunden.

// Die Namen aller Klänge.
export type SoundId = 'click' | 'chest' | 'levelUp' | 'kill' | 'wipe';

// Ein einzelner Ton eines Klangs.
export interface ToneData {
  frequency: number;   // Tonhöhe in Hertz (z.B. 523 = ein C)
  startMs: number;     // so viele Millisekunden nach Beginn des Klangs setzt der Ton ein
  durationMs: number;  // so lange klingt er
}

// Ein Klang: Lautstärke (0 bis 1), Klangfarbe und seine Töne.
export interface SoundData {
  volume: number;
  wave: 'sine' | 'triangle';
  tones: readonly ToneData[];
}

// Einstellungen für alle Klänge.
export const SOUND_SETTINGS = {
  attackMs: 10,                       // so schnell wird ein Ton laut (weich, ohne Knacken)
  releaseMs: 120,                     // so lange klingt ein Ton aus
  storageKey: 'server-first-2-ton',   // hier merkt sich der Browser, ob der Ton aus ist
} as const;

// Alle Klänge.
export const SOUNDS: Readonly<Record<SoundId, SoundData>> = {
  // Kurzer, leiser Klick für Knöpfe.
  click: {
    volume: 0.12,
    wave: 'sine',
    tones: [{ frequency: 660, startMs: 0, durationMs: 60 }],
  },
  // Kiste: drei Töne steigen an, dann ein heller Funkel-Ton.
  chest: {
    volume: 0.18,
    wave: 'triangle',
    tones: [
      { frequency: 392, startMs: 0, durationMs: 80 },
      { frequency: 523, startMs: 90, durationMs: 80 },
      { frequency: 659, startMs: 180, durationMs: 80 },
      { frequency: 1047, startMs: 300, durationMs: 260 },
    ],
  },
  // Level-Up: kleine Fanfare aus vier Tönen.
  levelUp: {
    volume: 0.2,
    wave: 'triangle',
    tones: [
      { frequency: 523, startMs: 0, durationMs: 110 },
      { frequency: 659, startMs: 120, durationMs: 110 },
      { frequency: 784, startMs: 240, durationMs: 110 },
      { frequency: 1047, startMs: 360, durationMs: 400 },
    ],
  },
  // Boss-Kill: große Fanfare, am Ende ein voller Akkord.
  kill: {
    volume: 0.2,
    wave: 'triangle',
    tones: [
      { frequency: 392, startMs: 0, durationMs: 130 },
      { frequency: 523, startMs: 140, durationMs: 130 },
      { frequency: 659, startMs: 280, durationMs: 130 },
      { frequency: 784, startMs: 420, durationMs: 130 },
      { frequency: 523, startMs: 560, durationMs: 700 },
      { frequency: 659, startMs: 560, durationMs: 700 },
      { frequency: 784, startMs: 560, durationMs: 700 },
      { frequency: 1047, startMs: 560, durationMs: 700 },
    ],
  },
  // Wipe: freundlich absteigend, nicht traurig.
  wipe: {
    volume: 0.14,
    wave: 'sine',
    tones: [
      { frequency: 659, startMs: 0, durationMs: 200 },
      { frequency: 523, startMs: 180, durationMs: 200 },
      { frequency: 440, startMs: 360, durationMs: 320 },
    ],
  },
};
