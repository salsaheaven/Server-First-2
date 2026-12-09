// tween: eine kleine Hilfe für Bewegungen in der Szene.
// Ein Tween läuft eine feste Zeit und meldet bei jedem Bild, wie weit er ist (0 bis 1).
// So lassen sich Verschieben, Ausblenden oder Balken-Füllen mit einer Zeile beschreiben.

interface Tween {
  duration: number;               // Dauer in Millisekunden
  elapsed: number;
  onUpdate: (progress: number) => void;
}

// Weicher Verlauf: schnell los, sanft ankommen.
export function easeOut(progress: number): number {
  return 1 - (1 - progress) * (1 - progress);
}

export class Tweens {
  private list: Tween[] = [];

  // Startet einen Tween. onUpdate bekommt den Fortschritt von 0 bis 1 (am Ende genau 1).
  add(duration: number, onUpdate: (progress: number) => void): void {
    this.list.push({ duration: Math.max(1, duration), elapsed: 0, onUpdate });
    onUpdate(0);
  }

  // Lässt alle Tweens um deltaMs Millisekunden weiterlaufen und entfernt fertige.
  update(deltaMs: number): void {
    for (const tween of this.list) {
      tween.elapsed = Math.min(tween.duration, tween.elapsed + deltaMs);
      tween.onUpdate(tween.elapsed / tween.duration);
    }
    this.list = this.list.filter((tween) => tween.elapsed < tween.duration);
  }

  // Bringt alle Tweens sofort ans Ende (z.B. beim Überspringen).
  finishAll(): void {
    for (const tween of this.list) {
      tween.onUpdate(1);
    }
    this.list = [];
  }
}
