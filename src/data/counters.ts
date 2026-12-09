// Die 4 Konter. Jeder Konter entschärft eine Boss-Mechanik (siehe KONZEPT.md, Abschnitt 4.1).

import type { CounterData } from '../core/types';

export const COUNTERS: readonly CounterData[] = [
  { id: 'interrupt', name: 'Unterbrechen' },
  { id: 'cleanse', name: 'Fluch lösen' },
  { id: 'breakArmor', name: 'Panzer brechen' },
  { id: 'calm', name: 'Wutanfall dämpfen' },
];
