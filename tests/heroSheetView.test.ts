// Tests für den Helden-Steckbrief: vollständige Texte und die Ansicht (KONZEPT.md, Abschnitt 3.7).
import { describe, expect, it } from 'vitest';
import { APPLICANT_NAMES } from '../src/data/applicants';
import { CLASSES } from '../src/data/classes';
import { ABILITY_DESCRIPTIONS, HERO_LORE } from '../src/data/heroTexts';
import { START_GROUP } from '../src/data/startGroup';
import { Hero } from '../src/systems/Hero';
import { getHeroLore, toHeroSheetView } from '../src/ui/heroSheetView';

describe('Texte für den Steckbrief', () => {
  it('erklärt jede Fähigkeit aller 8 Klassen mit einem Satz', () => {
    const abilityIds = CLASSES.flatMap((heroClass) => heroClass.abilities.map((ability) => ability.id));
    expect(abilityIds).toHaveLength(24);
    for (const id of abilityIds) {
      expect(ABILITY_DESCRIPTIONS[id], id).toBeTruthy();
    }
  });

  it('hat einen Lore-Text für jeden Spielernamen (Startgruppe und Bewerber)', () => {
    const names = [...START_GROUP.map((hero) => hero.name), ...APPLICANT_NAMES];
    expect(names).toHaveLength(35);
    for (const name of names) {
      expect(HERO_LORE[name], name).toBeTruthy();
    }
  });

  it('nutzt einen Ersatztext für unbekannte Namen', () => {
    expect(getHeroLore('Niemand')).toContain('Niemand');
  });
});

describe('toHeroSheetView', () => {
  it('zeigt Werte, Ausrüstung, Fähigkeiten, Level-Up-Stufen und Lore', () => {
    const hero = new Hero({ id: 'xx', name: 'xXSchattenXx', classId: 'rogue', rarity: 'green' });
    hero.addXp(100 + 150 + 200 + 250 + 300); // Level 6
    hero.equip({ id: 'w', slot: 'weapon', rarity: 'blue', itemLevel: 9, extraStats: ['crit'] });
    const sheet = toHeroSheetView(hero);
    const stats = hero.getStats();

    expect(sheet.level).toBe(6);
    expect(sheet.health).toBe(stats.maxHealth);
    expect(sheet.power).toBe(stats.power);
    expect(sheet.critPercent).toBe(10);
    expect(sheet.equipment.map((slot) => slot.slotName)).toEqual(['Waffe', 'Rüstung', 'Schmuck']);
    expect(sheet.equipment[0]).toEqual({ slotName: 'Waffe', rarity: 'blue', rarityName: 'Blau', itemLevel: 9, extras: 'Krit' });
    expect(sheet.equipment[1]?.itemLevel).toBeUndefined();

    expect(sheet.abilities.map((ability) => ability.name)).toEqual(['Dolchstich', 'Schattenwirbel', 'Kniekehlentritt']);
    expect(sheet.abilities[0]?.cooldownText).toBe('jede Runde');
    expect(sheet.abilities[2]?.counterName).toBe('Unterbrechen');
    expect(sheet.abilities[2]?.cooldownText).toBe('alle 3 Runden');

    expect(sheet.levelUps).toEqual([
      { level: 5, reached: true }, { level: 10, reached: false },
      { level: 15, reached: false }, { level: 20, reached: false },
    ]);
    expect(sheet.lore).toBe(HERO_LORE['xXSchattenXx']);
  });
});
