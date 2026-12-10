// Tests für Ticket #24: Ansichten für die Oberfläche.
import { describe, expect, it } from 'vitest';
import { Hero } from '../src/systems/Hero';
import { TEXTS } from '../src/data/texts';
import { fillText, getRaidBossName, getTacticHint, toApplicantView, toHeroView } from '../src/ui/views';

describe('toHeroView', () => {
  it('enthält alles, was eine Heldenkarte anzeigt', () => {
    const hero = new Hero({ id: 'omagerda', name: 'OmaGerda', classId: 'priestess', rarity: 'green' });
    hero.addXp(130);
    hero.equip({ id: 'w', slot: 'weapon', rarity: 'blue', itemLevel: 9, extraStats: [] });
    expect(toHeroView(hero)).toEqual({
      id: 'omagerda', name: 'OmaGerda', classId: 'priestess', className: 'Priesterin', classIcon: '✨',
      role: 'healer', roleName: 'Heiler', rarity: 'green',
      level: 2, xp: 30, xpToNextLevel: 150, isMaxLevel: false, itemLevel: 3,
    });
  });

  it('erkennt das Max-Level', () => {
    const hero = new Hero({ id: 'a', name: 'A', classId: 'rogue', rarity: 'green' });
    hero.addXp(1_000_000);
    expect(toHeroView(hero).isMaxLevel).toBe(true);
    expect(toHeroView(hero).xpToNextLevel).toBe(0);
  });
});

describe('fillText', () => {
  it('füllt Platzhalter und lässt unbekannte stehen', () => {
    expect(fillText('Tag {day} · Woche {week}', { day: 3, week: 1 })).toBe('Tag 3 · Woche 1');
    expect(fillText('+{upgrade} für {name}', { upgrade: 4 })).toBe('+4 für {name}');
  });
});

describe('Raid-Hilfen', () => {
  it('findet den Namen eines Raid-Bosses und den Satz zu einer Taktik', () => {
    expect(getRaidBossName('sturmzwillinge')).toBe('Die Sturmzwillinge');
    expect(getRaidBossName('unbekannt')).toBe('unbekannt');
    expect(getTacticHint('careful')).toBe(TEXTS.raid.tacticHints.careful);
    expect(getTacticHint('unbekannt')).toBe('');
  });
});

describe('toApplicantView', () => {
  it('zeigt einen Bewerber so, wie er als Held in den Kader käme', () => {
    const view = toApplicantView({ id: 'bewerber-2', name: 'Lootfee', classId: 'shaman', rarity: 'blue', level: 3, itemLevel: 5 });
    expect(view.id).toBe('bewerber-2');
    expect(view.name).toBe('Lootfee');
    expect(view.className).toBe('Schamane');
    expect(view.roleName).toBe(TEXTS.roles.healer);
    expect(view.rarity).toBe('blue');
    expect(view.level).toBe(3);
    expect(view.itemLevel).toBe(5);
    expect(view.xp).toBe(0);
  });
});
