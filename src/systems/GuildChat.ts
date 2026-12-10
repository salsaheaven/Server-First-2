// Der Gilden-Chat der ersten Tage als Abfrage für die Oberfläche.
// Liest die reinen Daten aus src/data/chat.ts und ergänzt Name und Klasse
// jedes Sprechers aus der Startgruppe. Die Oberfläche muss nur noch anzeigen.

import type { ClassId } from '../core/types';
import { GUILD_CHAT } from '../data/chat';
import { START_GROUP } from '../data/startGroup';

// Eine Chat-Nachricht, fertig für die Anzeige.
export interface ChatMessage {
  speakerId: string;
  speakerName: string;
  classId: ClassId;
  text: string;
}

// Die Chat-Nachrichten eines Tages (Tag 1 = erster Montag).
// Tage ohne Eintrag liefern eine leere Liste. Jeder Aufruf erzeugt neue Objekte,
// damit die Oberfläche die Daten nicht verändern kann.
export function getChatMessages(day: number): ChatMessage[] {
  const dayData = GUILD_CHAT.find((entry) => entry.day === day);
  if (!dayData) {
    return [];
  }

  const messages: ChatMessage[] = [];
  for (const line of dayData.lines) {
    const speaker = START_GROUP.find((entry) => entry.id === line.speakerId);
    // Gehört der Sprecher nicht zur Startgruppe, lassen wir die Zeile weg.
    if (!speaker) {
      continue;
    }
    messages.push({
      speakerId: speaker.id,
      speakerName: speaker.name,
      classId: speaker.classId,
      text: line.text,
    });
  }
  return messages;
}
