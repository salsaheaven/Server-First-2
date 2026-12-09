// BattleScene: spielt einen Kampf als kleine Szene mit PixiJS ab (KONZEPT.md, Abschnitt 2 und 12).
// Links stehen die Helden, rechts die Gegner. Die Schritte kommen aus buildPlayback (playback.ts).
// Tempo 1x/2x/4x, Überspringen ans Ende. Grafik vorerst: Karten mit Emoji, später Pixel-Art.

import { Application, Container } from 'pixi.js';
import { SCENE_LAYOUT, STEP_DURATION, type SCENE_SPEEDS } from '../data/scene';
import { readSceneColors, type SceneColors } from './colors';
import { FighterView } from './FighterView';
import type { PlaybackStep, SceneFighter } from './playback';
import { Tweens } from './tween';

// Eine erlaubte Tempo-Stufe.
export type SceneSpeed = (typeof SCENE_SPEEDS)[number];

export class BattleScene {
  private readonly app: Application;
  private readonly views = new Map<string, FighterView>();
  private readonly effects = new Container();
  private readonly tweens = new Tweens();
  private readonly steps: readonly PlaybackStep[];
  private readonly colors: SceneColors;
  private speed: SceneSpeed = 1;
  private index = 0;
  private stepElapsed = 0;
  private stepDuration = 0;
  private finished = false;
  private resolveDone: (() => void) | undefined;

  private constructor(app: Application, steps: readonly PlaybackStep[], colors: SceneColors) {
    this.app = app;
    this.steps = steps;
    this.colors = colors;
  }

  // Baut die Szene in einem HTML-Element auf. Die Breite richtet sich nach dem Element.
  static async create(element: HTMLElement, fighters: readonly SceneFighter[], steps: readonly PlaybackStep[]): Promise<BattleScene> {
    const colors = readSceneColors();
    const width = Math.max(300, contentWidth(element));
    const height = sceneHeight(fighters);
    const app = new Application();
    await app.init({ width, height, backgroundAlpha: 0, antialias: true, resolution: window.devicePixelRatio, autoDensity: true });
    element.appendChild(app.canvas);
    const scene = new BattleScene(app, steps, colors);
    scene.layout(fighters, width);
    app.stage.addChild(scene.effects);
    app.ticker.add((ticker) => scene.update(ticker.deltaMS));
    return scene;
  }

  // Spielt alle Schritte ab. Das Versprechen erfüllt sich, wenn die Szene zu Ende ist.
  play(): Promise<void> {
    return new Promise((resolve) => {
      this.resolveDone = resolve;
      if (this.steps.length === 0) this.finish();
      else this.beginStep();
    });
  }

  // Ändert das Tempo (1x, 2x, 4x).
  setSpeed(speed: SceneSpeed): void {
    this.speed = speed;
  }

  // Springt sofort ans Ende: zeigt den Endstand aller Kämpfer.
  skipToEnd(): void {
    this.tweens.finishAll();
    const last = this.steps[this.steps.length - 1];
    if (last !== undefined) {
      for (const view of this.views.values()) {
        const health = last.health[view.fighter.id] ?? view.fighter.maxHealth;
        view.setHealth(this.tweens, health, 1);
        view.setDefeated(health <= 0.0001);
      }
      this.tweens.finishAll();
    }
    this.finish();
  }

  // Räumt die Szene weg (beim Verlassen des Bildschirms).
  destroy(): void {
    this.app.destroy(true, { children: true });
  }

  // Stellt die Karten auf: Helden links (bei vielen in 2 Spalten), Gegner rechts.
  private layout(fighters: readonly SceneFighter[], width: number): void {
    const { padding, cardHeight, gap, maxHeroesPerColumn, heroAreaShare } = SCENE_LAYOUT;
    const heroes = fighters.filter((fighter) => fighter.isHero);
    const enemies = fighters.filter((fighter) => !fighter.isHero);
    const heroColumns = heroes.length > maxHeroesPerColumn ? 2 : 1;
    const heroArea = width * heroAreaShare - padding * 1.5;
    const heroWidth = (heroArea - gap * (heroColumns - 1)) / heroColumns;
    const enemyWidth = width * (1 - heroAreaShare) - padding * 1.5;
    const enemyX = width * heroAreaShare + padding / 2;
    const rowsUsed = Math.max(Math.ceil(heroes.length / heroColumns), enemies.length);
    const enemyOffset = ((rowsUsed - enemies.length) * (cardHeight + gap)) / 2;

    heroes.forEach((fighter, index) => {
      const column = Math.floor(index / maxHeroesPerColumn);
      const row = index % maxHeroesPerColumn;
      const box = { x: padding + column * (heroWidth + gap), y: padding + row * (cardHeight + gap), width: heroWidth, height: cardHeight };
      this.addView(fighter, box);
    });
    enemies.forEach((fighter, index) => {
      const box = { x: enemyX, y: padding + enemyOffset + index * (cardHeight + gap), width: enemyWidth, height: cardHeight };
      this.addView(fighter, box);
    });
  }

  // Legt die Karte eines Kämpfers an.
  private addView(fighter: SceneFighter, box: { x: number; y: number; width: number; height: number }): void {
    const view = new FighterView(fighter, box, this.colors);
    this.views.set(fighter.id, view);
    this.app.stage.addChild(view.root);
  }

  // Wird bei jedem Bild aufgerufen: Bewegungen weiterlaufen lassen und zum nächsten Schritt wechseln.
  private update(deltaMs: number): void {
    const scaled = deltaMs * this.speed;
    this.tweens.update(scaled);
    if (this.finished || this.resolveDone === undefined) return;
    this.stepElapsed += scaled;
    if (this.stepElapsed >= this.stepDuration) {
      this.index += 1;
      if (this.index >= this.steps.length) this.finish();
      else this.beginStep();
    }
  }

  // Startet den aktuellen Schritt: Bewegung, Sprechblase, Treffer, Lebensbalken, Gefallene.
  private beginStep(): void {
    const step = this.steps[this.index];
    if (step === undefined) return;
    this.stepElapsed = 0;
    this.stepDuration = STEP_DURATION[step.kind];
    const duration = this.stepDuration;
    const actor = this.views.get(step.actorId);

    if (actor !== undefined && (step.kind === 'action' || step.kind === 'attack' || step.kind === 'counter')) {
      actor.nudge(this.tweens, duration * 0.6);
    }
    if (actor !== undefined && step.label !== undefined) {
      const color = step.kind === 'counter' ? this.colors.green : step.kind === 'action' ? this.colors.wood : step.kind === 'announce' ? this.colors.sun : this.colors.hit;
      actor.showBubble(this.tweens, this.effects, step.kind === 'counter' ? `${step.label}!` : step.label, color, duration);
    }
    for (const hit of step.hits) {
      this.views.get(hit.targetId)?.showHit(this.tweens, this.effects, hit.amount, hit.kind, duration * 0.7);
    }
    for (const view of this.views.values()) {
      const health = step.health[view.fighter.id];
      if (health !== undefined) view.setHealth(this.tweens, health, duration * 0.5);
    }
    for (const id of step.deaths) {
      this.views.get(id)?.setDefeated(true);
    }
  }

  // Beendet die Szene und meldet das dem Aufrufer.
  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.resolveDone?.();
  }
}

// Breite des Inhalts eines Elements (ohne Innenabstand), damit die Szene nicht über den Rand ragt.
function contentWidth(element: HTMLElement): number {
  const style = getComputedStyle(element);
  return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
}

// Höhe der Szene: so viele Zeilen, wie die längere Seite braucht.
function sceneHeight(fighters: readonly SceneFighter[]): number {
  const { padding, cardHeight, gap, maxHeroesPerColumn } = SCENE_LAYOUT;
  const heroes = fighters.filter((fighter) => fighter.isHero).length;
  const enemies = fighters.length - heroes;
  const heroRows = heroes > maxHeroesPerColumn ? Math.ceil(heroes / 2) : heroes;
  const rows = Math.max(heroRows, enemies, 1);
  return padding * 2 + rows * cardHeight + (rows - 1) * gap + 20;
}
