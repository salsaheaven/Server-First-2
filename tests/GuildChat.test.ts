// Tests für den Gilden-Chat der ersten Tage (src/systems/GuildChat.ts).

import { describe, expect, it } from 'vitest';
import { GUILD_CHAT } from '../src/data/chat';
import { START_GROUP } from '../src/data/startGroup';
import { getChatMessages } from '../src/systems/GuildChat';

describe('getChatMessages', () => {
  it('liefert am ersten Tag die Zeilen von Tag 1 in der richtigen Reihenfolge', () => {
    const messages = getChatMessages(1);
    expect(messages.map((message) => message.text)).toEqual(GUILD_CHAT[0]?.lines.map((line) => line.text));
  });

  it('der erste Satz des Spiels kommt von OmaGerda', () => {
    const first = getChatMessages(1)[0];
    expect(first?.speakerId).toBe('omagerda');
    expect(first?.speakerName).toBe('OmaGerda');
    expect(first?.classId).toBe('priestess');
  });

  it('übersetzt jeden Sprecher in Name und Klasse aus der Startgruppe', () => {
    for (const message of getChatMessages(4)) {
      const hero = START_GROUP.find((entry) => entry.id === message.speakerId);
      expect(hero).toBeDefined();
      expect(message.speakerName).toBe(hero?.name);
      expect(message.classId).toBe(hero?.classId);
    }
  });

  it('Tage ohne Eintrag haben keinen Chat', () => {
    expect(getChatMessages(9)).toEqual([]);
    expect(getChatMessages(42)).toEqual([]);
    expect(getChatMessages(0)).toEqual([]);
  });

  it('jeder Sprecher in den Daten gehört zur Startgruppe', () => {
    const ids = new Set(START_GROUP.map((entry) => entry.id));
    for (const day of GUILD_CHAT) {
      for (const line of day.lines) {
        expect(ids.has(line.speakerId)).toBe(true);
      }
    }
  });

  it('jeder Tag kommt höchstens einmal vor', () => {
    const days = GUILD_CHAT.map((entry) => entry.day);
    expect(new Set(days).size).toBe(days.length);
  });

  it('liefert neue Objekte, damit die Oberfläche die Daten nicht verändern kann', () => {
    const first = getChatMessages(2);
    const second = getChatMessages(2);
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(first[0]).not.toBe(second[0]);
  });
});
