// FighterView: ein Kämpfer in der Szene: eine runde Karte mit Emoji, Namen und Lebensbalken.
// Sie kann wackeln, aufleuchten, Zahlen aufsteigen lassen und eine Sprechblase zeigen.

import { Container, Graphics, Text } from 'pixi.js';
import type { SceneColors } from './colors';
import type { SceneFighter } from './playback';
import { easeOut, type Tweens } from './tween';

export class FighterView {
  readonly fighter: SceneFighter;
  readonly root = new Container();
  private readonly body = new Container();
  private readonly flash = new Graphics();
  private readonly healthFill = new Graphics();
  private readonly colors: SceneColors;
  private readonly width: number;
  private readonly height: number;
  private shownHealth: number;

  // Baut die Karte an Position (x, y) mit der angegebenen Größe.
  constructor(fighter: SceneFighter, box: { x: number; y: number; width: number; height: number }, colors: SceneColors) {
    this.fighter = fighter;
    this.colors = colors;
    this.width = box.width;
    this.height = box.height;
    this.shownHealth = fighter.maxHealth;
    this.root.position.set(box.x, box.y);

    const card = new Graphics().roundRect(0, 0, box.width, box.height, 10).fill(colors.card).stroke({ width: 2, color: colors.wood });
    this.flash.roundRect(0, 0, box.width, box.height, 10).fill(colors.hit);
    this.flash.alpha = 0;
    const iconSize = Math.min(24, box.height * 0.5);
    const icon = new Text({ text: fighter.icon, style: { fontSize: iconSize } });
    icon.position.set(6, 4);
    const name = new Text({ text: fighter.name, style: { fontSize: 11, fill: colors.text, fontWeight: 'bold', fontFamily: 'system-ui' } });
    name.position.set(iconSize + 10, 6);
    name.width = Math.min(name.width, box.width - iconSize - 14);
    const healthBack = new Graphics().roundRect(6, box.height - 12, box.width - 12, 7, 4).fill(colors.bg);

    this.body.addChild(card, this.flash, icon, name, healthBack, this.healthFill);
    this.root.addChild(this.body);
    this.drawHealth(fighter.maxHealth);
  }

  // Mittelpunkt der Karte (für Zahlen und Sprechblasen).
  center(): { x: number; y: number } {
    return { x: this.root.x + this.width / 2, y: this.root.y + this.height / 2 };
  }

  // Ein kurzer Schubs zur Mitte hin (Angriff bzw. Fähigkeit).
  nudge(tweens: Tweens, duration: number): void {
    const direction = this.fighter.isHero ? 1 : -1;
    tweens.add(duration, (progress) => {
      this.body.x = Math.sin(progress * Math.PI) * 10 * direction;
    });
  }

  // Leuchtet kurz auf (getroffen) und lässt die Zahl aufsteigen.
  showHit(tweens: Tweens, layer: Container, amount: number, kind: 'damage' | 'heal', duration: number): void {
    if (kind === 'damage') {
      tweens.add(duration, (progress) => {
        this.flash.alpha = 0.45 * (1 - progress);
      });
    }
    const label = new Text({
      text: `${kind === 'heal' ? '+' : '−'}${Math.round(amount)}`,
      style: { fontSize: 14, fontWeight: 'bold', fontFamily: 'system-ui', fill: kind === 'heal' ? this.colors.heal : this.colors.hit },
    });
    const start = this.center();
    label.anchor.set(0.5);
    layer.addChild(label);
    tweens.add(duration * 1.4, (progress) => {
      label.position.set(start.x, start.y - 8 - easeOut(progress) * 22);
      label.alpha = 1 - progress * progress;
      if (progress >= 1) label.destroy();
    });
  }

  // Zeigt eine Sprechblase über der Karte (Ansage, Konter, Mechanik).
  showBubble(tweens: Tweens, layer: Container, text: string, color: string, duration: number): void {
    const label = new Text({ text, style: { fontSize: 12, fontWeight: 'bold', fontFamily: 'system-ui', fill: this.colors.card } });
    const bubble = new Container();
    const background = new Graphics().roundRect(-label.width / 2 - 6, -10, label.width + 12, 20, 10).fill(color);
    label.anchor.set(0.5);
    bubble.addChild(background, label);
    const position = this.center();
    bubble.position.set(position.x, this.root.y - 4);
    layer.addChild(bubble);
    tweens.add(duration, (progress) => {
      bubble.alpha = progress < 0.8 ? 1 : (1 - progress) * 5;
      if (progress >= 1) bubble.destroy();
    });
  }

  // Lässt den Lebensbalken weich zum neuen Wert laufen.
  setHealth(tweens: Tweens, health: number, duration: number): void {
    const from = this.shownHealth;
    const to = Math.max(0, health);
    this.shownHealth = to;
    tweens.add(duration, (progress) => this.drawHealth(from + (to - from) * easeOut(progress)));
  }

  // Graut die Karte aus (gefallen).
  setDefeated(defeated: boolean): void {
    this.root.alpha = defeated ? 0.35 : 1;
  }

  // Zeichnet den Lebensbalken für einen Wert.
  private drawHealth(health: number): void {
    const fraction = Math.max(0, Math.min(1, health / this.fighter.maxHealth));
    this.healthFill.clear();
    if (fraction > 0) {
      this.healthFill.roundRect(6, this.height - 12, (this.width - 12) * fraction, 7, 4).fill(this.fighter.isHero ? this.colors.green : this.colors.hit);
    }
  }
}
