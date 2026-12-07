// Random: der einzige Zufallsgenerator im Spiel.
// Er ist "gesät" (seed): Mit demselben Startwert kommen immer dieselben Zahlen heraus.
// Dadurch sind Tests wiederholbar, und der Zufall kann mitgespeichert werden.
// Nie Math.random() benutzen, immer diese Klasse.

export interface RandomSaveData {
  state: number;
}

export class Random {
  private state: number;

  // Erzeugt einen Zufallsgenerator mit einem Startwert (eine ganze Zahl).
  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  // Liefert eine Kommazahl von 0 (inklusive) bis 1 (exklusive).
  // Verfahren: "Mulberry32", ein kleiner, bekannter Zufallsgenerator.
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  // Liefert eine ganze Zahl von min bis max (beide inklusive).
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  // Liefert true mit der angegebenen Wahrscheinlichkeit (0 bis 1).
  chance(probability: number): boolean {
    return this.next() < probability;
  }

  // Wählt ein zufälliges Element aus einer Liste. Die Liste darf nicht leer sein.
  pick<T>(list: readonly T[]): T {
    if (list.length === 0) {
      throw new Error('Random.pick: Die Liste ist leer.');
    }
    const item = list[this.int(0, list.length - 1)];
    return item as T;
  }

  // Speichert den aktuellen Zustand, damit der Zufall nach dem Laden genau so weitergeht.
  toSaveData(): RandomSaveData {
    return { state: this.state };
  }

  // Stellt einen Zufallsgenerator aus gespeicherten Daten wieder her.
  static fromSaveData(data: RandomSaveData): Random {
    const random = new Random(0);
    random.state = data.state >>> 0;
    return random;
  }
}
