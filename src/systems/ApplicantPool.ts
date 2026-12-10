// ApplicantPool: die Bewerber der aktuellen Woche (KONZEPT.md, Abschnitt 3.3).
// Am Montag werden neue gewürfelt und ersetzen die alten. Wer aufgenommen wird, verschwindet aus der Liste.

import type { Applicant } from '../core/applicantTypes';
import type { Random } from '../core/Random';
import { rollApplicants } from './Applicants';
import type { Hero } from './Hero';

// So wird die Bewerber-Liste gespeichert und wieder geladen.
export interface ApplicantPoolSaveData {
  applicants: Applicant[];
  count: number;   // so viele Bewerber gab es in der Saison schon (für eindeutige ids)
}

export class ApplicantPool {
  private applicants: Applicant[];
  private count: number;

  private constructor(applicants: Applicant[], count: number) {
    this.applicants = applicants;
    this.count = count;
  }

  // Eine leere Liste für den Saisonstart (die ersten Bewerber kommen mit rollWeek).
  static empty(): ApplicantPool {
    return new ApplicantPool([], 0);
  }

  // Die wartenden Bewerber.
  getAll(): readonly Applicant[] {
    return this.applicants;
  }

  // Würfelt die Bewerber einer neuen Woche; sie ersetzen die alten.
  // Namen aus dem Kader werden nicht vergeben, Level und Item-Level richten sich nach dem Kader.
  rollWeek(random: Random, week: number, roster: readonly Hero[]): void {
    this.applicants = rollApplicants({
      random,
      week,
      roster,
      takenNames: roster.map((hero) => hero.name),
      firstNumber: this.count + 1,
    });
    this.count += this.applicants.length;
  }

  // Nimmt einen Bewerber aus der Liste und gibt ihn zurück (undefined: diese id wartet nicht).
  take(applicantId: string): Applicant | undefined {
    const applicant = this.applicants.find((entry) => entry.id === applicantId);
    this.applicants = this.applicants.filter((entry) => entry.id !== applicantId);
    return applicant;
  }

  // Wandelt die Liste in speicherbare Daten um.
  toSaveData(): ApplicantPoolSaveData {
    return { applicants: this.applicants.map((applicant) => ({ ...applicant })), count: this.count };
  }

  // Baut die Liste aus gespeicherten Daten wieder auf.
  static fromSaveData(data: ApplicantPoolSaveData): ApplicantPool {
    return new ApplicantPool(data.applicants.map((applicant) => ({ ...applicant })), data.count);
  }
}
