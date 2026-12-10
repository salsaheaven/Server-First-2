// Klang-Baustein: spielt die Klänge aus src/data/sounds.ts mit dem Web-Audio-Teil des Browsers ab.
// Ganz ohne Sound-Dateien und ohne neue Pakete. Der Ton lässt sich aus- und einschalten,
// und der Browser merkt sich die Einstellung im localStorage.

import { SOUNDS, SOUND_SETTINGS, type SoundId } from '../data/sounds';

// Der eine AudioContext für alle Klänge. Er wird erst beim ersten playSound angelegt,
// weil Browser Ton erst nach einer Nutzer-Aktion erlauben.
let context: AudioContext | undefined;

// Spielt einen Klang. Tut nichts, wenn der Ton aus ist oder der Browser kein Web-Audio kann.
export function playSound(id: SoundId): void {
  if (isMuted()) {
    return;
  }

  const audio = getContext();
  if (audio === undefined) {
    return;
  }

  // Ein angehaltener Context (z.B. nach dem Laden) muss erst wieder starten.
  if (audio.state === 'suspended') {
    void audio.resume();
  }

  const sound = SOUNDS[id];
  const now = audio.currentTime;

  for (const tone of sound.tones) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = sound.wave;
    oscillator.frequency.value = tone.frequency;

    // Alle Zeiten stehen in Millisekunden in den Daten und werden hier zu Sekunden.
    const startTime = now + tone.startMs / 1000;
    const endTime = startTime + tone.durationMs / 1000;
    const attackEnd = startTime + SOUND_SETTINGS.attackMs / 1000;
    const releaseEnd = endTime + SOUND_SETTINGS.releaseMs / 1000;

    // Weich laut werden, bis zum Ende der Dauer halten und dann weich ausklingen.
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(sound.volume, attackEnd);
    gain.gain.setValueAtTime(sound.volume, endTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start(startTime);
    oscillator.stop(releaseEnd);
  }
}

// Ist der Ton gerade aus?
export function isMuted(): boolean {
  try {
    return localStorage.getItem(SOUND_SETTINGS.storageKey) === 'aus';
  } catch {
    // Privater Modus: localStorage gesperrt, also wie „Ton an“ behandeln.
    return false;
  }
}

// Schaltet den Ton aus (true) oder ein (false) und merkt es sich im localStorage.
export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(SOUND_SETTINGS.storageKey, muted ? 'aus' : 'an');
  } catch {
    // Privater Modus: nicht speicherbar, der Ton bleibt einfach an.
  }
}

// Legt den einen AudioContext beim ersten Gebrauch an.
// Gibt es kein window.AudioContext (z.B. in Tests), kommt undefined zurück.
function getContext(): AudioContext | undefined {
  if (context !== undefined) {
    return context;
  }
  if (typeof window === 'undefined' || window.AudioContext === undefined) {
    return undefined;
  }
  context = new window.AudioContext();
  return context;
}
