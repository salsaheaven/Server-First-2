// playback: macht aus den Ereignissen eines Kampfes (BattleResult.events) eine Liste von Schritten,
// die die Kampf-Szene nacheinander abspielt. Reine Logik ohne Grafik, damit sie getestet werden kann.
//
// Ein Schritt ist das, was man auf einmal sieht: ein Held nutzt eine Fähigkeit und trifft, ein Gegner kündigt
// eine Mechanik an, ein Held kontert, eine Mechanik trifft die Gruppe, ein Gegner greift an, ein Fluch tickt.
// Zu jedem Schritt steht das Leben aller Kämpfer danach, damit die Szene ihre Balken richtig zeigt.

import type { BattleEvent, BattleResult } from '../core/types';

// Ein Kämpfer, wie die Szene ihn braucht.
export interface SceneFighter {
  id: string;          // wie im Kampf: Helden-id bzw. "<Gegner-id>-<Position>"
  name: string;
  icon: string;        // vorerst ein Emoji
  isHero: boolean;
  maxHealth: number;
}

// Was in einem Schritt passiert.
// action = Held nutzt eine Fähigkeit, attack = Gegner greift an, announce = Gegner kündigt eine Mechanik an,
// counter = Held verhindert sie, mechanic = Mechanik trifft, tick = Wirkung über Zeit zu Rundenbeginn.
export type StepKind = 'action' | 'attack' | 'announce' | 'counter' | 'mechanic' | 'tick';

// Ein Treffer bzw. eine Heilung in einem Schritt.
export interface SceneHit {
  targetId: string;
  amount: number;
  kind: 'damage' | 'heal';
}

// Ein Schritt der Szene.
export interface PlaybackStep {
  round: number;
  kind: StepKind;
  actorId: string;
  label: string | undefined;        // Name der Fähigkeit, Mechanik oder des Konters (undefined: nichts anzeigen)
  hits: SceneHit[];
  deaths: string[];                 // ids der Kämpfer, die in diesem Schritt fallen
  health: Record<string, number>;   // Leben aller Kämpfer nach diesem Schritt
}

// Baut die Schritte eines Kampfes. names übersetzt ids von Fähigkeiten, Mechaniken und Kontern in Anzeigenamen.
export function buildPlayback(
  result: BattleResult, fighters: readonly SceneFighter[], names: Readonly<Record<string, string>>,
): PlaybackStep[] {
  const health: Record<string, number> = {};
  for (const fighter of fighters) {
    health[fighter.id] = fighter.maxHealth;
  }
  const heroIds = new Set(fighters.filter((fighter) => fighter.isHero).map((fighter) => fighter.id));

  const steps: PlaybackStep[] = [];
  let current: PlaybackStep | undefined;
  const announced = new Map<string, string | undefined>();  // zuletzt angekündigte Mechanik je Gegner

  // Beginnt einen neuen Schritt und merkt ihn sich als aktuellen.
  const start = (event: BattleEvent, kind: StepKind, label: string | undefined): PlaybackStep => {
    current = { round: event.round, kind, actorId: event.actorId, label, hits: [], deaths: [], health: {} };
    steps.push(current);
    return current;
  };

  for (const event of result.events) {
    switch (event.type) {
      case 'ability':
        start(event, 'action', lookup(names, event.abilityId));
        break;
      case 'mechanicStart':
        announced.set(event.actorId, lookup(names, event.abilityId));
        start(event, 'announce', lookup(names, event.abilityId));
        break;
      case 'mechanicCountered':
        // Der Konter gehört zur Fähigkeit, die der Held gerade benutzt hat.
        if (current !== undefined && current.actorId === event.actorId && current.round === event.round) {
          current.kind = 'counter';
          current.label = lookup(names, event.counter);
        } else {
          start(event, 'counter', lookup(names, event.counter));
        }
        break;
      case 'mechanicHit':
        start(event, 'mechanic', announced.get(event.actorId));
        break;
      case 'damage':
      case 'heal': {
        const step = belongsToCurrent(current, event) ? current : start(event, newStepKind(event, heroIds), undefined);
        if (step !== undefined) applyHit(step, event, health);
        break;
      }
      case 'death':
        if (current !== undefined) current.deaths.push(event.targetId ?? '');
        break;
      default:
        // Andere Ereignisse zeigt die Szene (noch) nicht.
        break;
    }
    if (current !== undefined) {
      current.health = { ...health };
    }
  }
  return steps;
}

// Gehört ein Schaden bzw. eine Heilung zum aktuellen Schritt? (gleicher Handelnder, gleiche Runde, kein Ansage-Schritt)
function belongsToCurrent(current: PlaybackStep | undefined, event: BattleEvent): current is PlaybackStep {
  return current !== undefined && current.actorId === event.actorId && current.round === event.round
    && current.kind !== 'announce' && current.kind !== 'tick';
}

// Welche Art Schritt ein Schaden bzw. eine Heilung ohne vorherige Fähigkeit ist:
// Schaden eines Gegners ist ein Angriff (auch Fluch-Schaden, den die Ereignisse nicht eigens markieren),
// alles andere eine Wirkung über Zeit (z.B. Heilung über Zeit zu Rundenbeginn).
function newStepKind(event: BattleEvent, heroIds: ReadonlySet<string>): StepKind {
  return event.type === 'damage' && !heroIds.has(event.actorId) ? 'attack' : 'tick';
}

// Trägt einen Treffer in den Schritt ein und rechnet das Leben nach.
function applyHit(step: PlaybackStep, event: BattleEvent, health: Record<string, number>): void {
  const targetId = event.targetId ?? '';
  const amount = event.amount ?? 0;
  const kind = event.type === 'heal' ? 'heal' : 'damage';
  step.hits.push({ targetId, amount, kind });
  health[targetId] = (health[targetId] ?? 0) + (kind === 'heal' ? amount : -amount);
}

// Sucht einen Anzeigenamen; ohne id oder ohne Eintrag: undefined.
function lookup(names: Readonly<Record<string, string>>, id: string | undefined): string | undefined {
  return id === undefined ? undefined : names[id];
}
