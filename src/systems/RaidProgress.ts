// RaidProgress: der Fortschritt einer Saison im Raid (KONZEPT.md, Abschnitt 7.1).
// Pro Boss merkt es sich den besten Versuch in Prozent, die Zahl der Wipes,
// ob der Boss diese Woche liegt und welche Mechaniken schon aufgedeckt sind.
// Der beste Versuch ist so viel Leben, wie der Boss mindestens noch hatte:
// 100 bedeutet "nie versucht", 0 bedeutet "gelegt".

// Der gespeicherte Zustand eines einzelnen Bosses.
export interface BossProgressSaveData {
  bossId: string;
  bestHealthPercent: number; // bester Versuch: so viel Leben hatte der Boss mindestens noch (100 = nie versucht, 0 = gelegt)
  wipes: number; // so viele verlorene Versuche
  killedThisWeek: boolean; // liegt bis zum nächsten Montag
  everKilled: boolean; // schon einmal in dieser Saison gelegt
  revealedMechanicIds: string[]; // aufgedeckte Mechaniken in der Reihenfolge des Aufdeckens
}

// Der gespeicherte Zustand des ganzen Raid-Fortschritts.
export interface RaidProgressSaveData {
  bosses: BossProgressSaveData[];
}

// Baut den Startzustand eines Bosses: nie versucht, nicht gelegt, nichts aufgedeckt.
function createBossProgress(bossId: string): BossProgressSaveData {
  return {
    bossId,
    bestHealthPercent: 100,
    wipes: 0,
    killedThisWeek: false,
    everKilled: false,
    revealedMechanicIds: [],
  };
}

export class RaidProgress {
  // Die Bosse in Raid-Reihenfolge mit ihrem jeweiligen Fortschritt.
  private bosses: BossProgressSaveData[];

  // Ein neuer Raid-Fortschritt startet mit allen Bossen auf dem Anfangszustand.
  constructor(bossIds: readonly string[]) {
    this.bosses = bossIds.map((bossId) => createBossProgress(bossId));
  }

  // Sucht den Fortschritt zu einer Boss-id. Ein unbekannter Boss ist ein Programmierfehler.
  private findBoss(bossId: string): BossProgressSaveData {
    const boss = this.bosses.find((entry) => entry.bossId === bossId);
    if (boss === undefined) {
      throw new Error(`Unbekannter Boss: ${bossId}.`);
    }
    return boss;
  }

  // Gibt den besten Versuch zurück (so viel Leben hatte der Boss mindestens noch).
  getBestHealthPercent(bossId: string): number {
    return this.findBoss(bossId).bestHealthPercent;
  }

  // Gibt zurück, wie viele verlorene Versuche es an diesem Boss gab.
  getWipes(bossId: string): number {
    return this.findBoss(bossId).wipes;
  }

  // Sagt, ob dieser Boss in der aktuellen Woche schon liegt.
  isKilledThisWeek(bossId: string): boolean {
    return this.findBoss(bossId).killedThisWeek;
  }

  // Sagt, ob dieser Boss in dieser Saison schon einmal gelegt wurde.
  hasEverKilled(bossId: string): boolean {
    return this.findBoss(bossId).everKilled;
  }

  // Gibt die aufgedeckten Mechaniken als Kopie zurück, damit niemand von außen etwas ändert.
  getRevealedMechanicIds(bossId: string): string[] {
    return [...this.findBoss(bossId).revealedMechanicIds];
  }

  // Gibt den ersten Boss in Raid-Reihenfolge zurück, der diese Woche noch nicht liegt.
  // Liegen alle, ist das Ergebnis undefined.
  getFirstAliveBossId(): string | undefined {
    const boss = this.bosses.find((entry) => !entry.killedThisWeek);
    return boss?.bossId;
  }

  // Trägt einen Versuch an einem Boss ein (Sieg oder Wipe) und liefert die neu
  // aufgedeckte Mechanik-id zurück. Wird nichts aufgedeckt, ist das Ergebnis undefined.
  // mechanicIds sind alle Mechaniken dieses Bosses in ihrer Reihenfolge.
  recordAttempt(
    bossId: string,
    won: boolean,
    bossHealthPercent: number,
    mechanicIds: readonly string[],
  ): string | undefined {
    const boss = this.findBoss(bossId);

    // Ein Sieg legt den Boss für diese Woche und setzt den Bestwert auf 0.
    if (won) {
      boss.killedThisWeek = true;
      boss.everKilled = true;
      boss.bestHealthPercent = 0;
      return undefined;
    }

    // Ein Wipe zählt einen Versuch mehr und verbessert bei Bedarf den Bestwert.
    boss.wipes += 1;
    if (bossHealthPercent < boss.bestHealthPercent) {
      boss.bestHealthPercent = bossHealthPercent;
    }

    // Die erste noch nicht aufgedeckte Mechanik wird aufgedeckt.
    const nextMechanic = mechanicIds.find(
      (mechanicId) => !boss.revealedMechanicIds.includes(mechanicId),
    );
    if (nextMechanic === undefined) {
      return undefined;
    }
    boss.revealedMechanicIds.push(nextMechanic);
    return nextMechanic;
  }

  // Beginnt eine neue Woche: gelegte Bosse stehen wieder auf, alles andere bleibt.
  startNewWeek(): void {
    for (const boss of this.bosses) {
      boss.killedThisWeek = false;
    }
  }

  // Speichert den Fortschritt aller Bosse in Raid-Reihenfolge als einfache Daten.
  toSaveData(): RaidProgressSaveData {
    return {
      bosses: this.bosses.map((boss) => ({
        bossId: boss.bossId,
        bestHealthPercent: boss.bestHealthPercent,
        wipes: boss.wipes,
        killedThisWeek: boss.killedThisWeek,
        everKilled: boss.everKilled,
        revealedMechanicIds: [...boss.revealedMechanicIds],
      })),
    };
  }

  // Stellt den Raid-Fortschritt aus gespeicherten Daten wieder her.
  static fromSaveData(data: RaidProgressSaveData): RaidProgress {
    const raid = new RaidProgress(data.bosses.map((boss) => boss.bossId));
    raid.bosses = data.bosses.map((boss) => ({
      bossId: boss.bossId,
      bestHealthPercent: boss.bestHealthPercent,
      wipes: boss.wipes,
      killedThisWeek: boss.killedThisWeek,
      everKilled: boss.everKilled,
      revealedMechanicIds: [...boss.revealedMechanicIds],
    }));
    return raid;
  }
}
