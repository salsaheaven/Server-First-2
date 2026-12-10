// Typen rund um die Rivalen-Gilden (KONZEPT.md, Abschnitt 8.1).
// Die Rivalen kämpfen nicht wirklich: Ihr Fortschritt wird an jedem Raid-Tag ausgewürfelt.

// Eine Rivalen-Gilde aus dem Pool mit ihrer Persönlichkeit als Zahlen.
export interface RivalData {
  id: string;
  name: string;
  skill: number;   // vervielfacht die Kill-Chance (1 = normal, 1.3 = stark)
  luck: number;    // wird zur Kill-Chance addiert (0.1 = Glückspilz, −0.05 = Pechvogel)
}

// Wie schnell die Rivalen einen Raid-Boss legen (je Boss in Raid-Reihenfolge).
// Chance an einem Raid-Tag ab startWeek: startChance + (Woche − startWeek) × perWeek, höchstens maxChance;
// danach mit skill malgenommen und luck addiert, am Ende zwischen 0 und maxChance begrenzt.
export interface RivalBossPace {
  startWeek: number;
  startChance: number;
  perWeek: number;
  maxChance: number;
}

// Ein erster Kill eines Bosses durch eine Gilde (Rivale oder Spieler).
export interface GuildKill {
  guildId: string;       // id der Rivalen-Gilde oder PLAYER_GUILD_ID
  bossId: string;
  day: number;
  serverFirst: boolean;  // war das der erste Kill dieses Bosses auf dem Server?
}

// Eine Zeile der Rangliste.
export interface RankingEntry {
  guildId: string;
  name: string;
  isPlayer: boolean;
  bossesKilled: number;          // so viele verschiedene Bosse hat die Gilde schon gelegt
  lastKillDay: number | undefined;  // Tag des letzten neuen Kills (früher ist besser)
}
