<!-- DayEndScreen: der Tagesabschluss nach „Tag beenden“.
     Zeigt, wie der Dungeon lief, was in der Kiste war und wie viele EP jeder Held bekommen hat.
     Der Bildschirm liest nur aus gameState und ruft nur dessen Methoden auf. -->
<script lang="ts">
  import type { HeroDayResult, RarityId } from '../../core/types';
  import { onMount } from 'svelte';
  import { DUNGEONS } from '../../data/dungeons';
  import { RARITIES } from '../../data/rarities';
  import { WOLKENZITADELLE } from '../../data/raids';
  import { TEXTS } from '../../data/texts';
  import { getBossMechanics, getRaidBoss } from '../../systems/RaidDay';
  import HeroCard from '../components/HeroCard.svelte';
  import KillTicker from '../components/KillTicker.svelte';
  import { gameState } from '../gameState.svelte';
  import { playSound } from '../sound';
  import { fillText, getDungeonName, getRaidBossName, type HeroView } from '../views';

  // Der Tagesbericht kann fehlen, wenn noch kein Tag beendet wurde.
  const report = $derived(gameState.lastReport);

  // Einmal beim Öffnen: Fanfare beim Level-Aufstieg, sonst der Kisten-Klang.
  onMount(() => {
    const current = gameState.lastReport;
    if (current === undefined) return;
    if (current.heroes.some((result) => result.levelAfter > result.levelBefore)) playSound('levelUp');
    else if (current.chest) playSound('chest');
  });

  // Sucht die Anzeige-Daten eines Helden aus dem Kader.
  function findHero(heroId: string): HeroView | undefined { return gameState.heroes.find((hero) => hero.id === heroId); }
  // Zahl der Begegnungen eines Dungeons (für „x von y Begegnungen“).
  function encounterCount(dungeonId: string): number {
    const dungeon = DUNGEONS.find((entry) => entry.id === dungeonId);
    return dungeon ? dungeon.encounters.length : 0;
  }

  // Anzeigename einer Seltenheit (z.B. „Blau“).
  function rarityName(rarityId: RarityId): string {
    const rarity = RARITIES.find((entry) => entry.id === rarityId);
    return rarity ? rarity.name : rarityId;
  }

  // Der Name einer Boss-Mechanik (z.B. „Doppelzauber“).
  function mechanicName(bossId: string, mechanicId: string): string {
    const boss = getRaidBoss(WOLKENZITADELLE, bossId);
    const mechanic = getBossMechanics(boss).find((entry) => entry.id === mechanicId);
    return mechanic ? mechanic.name : mechanicId;
  }

  // Der Text, was ein Held an diesem Tag gemacht hat.
  function taskText(result: HeroDayResult): string {
    if (result.task === 'dungeon') return TEXTS.dayEnd.dungeon;
    if (result.task === 'raid') return TEXTS.dayEnd.raid;
    return TEXTS.dayEnd.training;
  }
</script>

<section class="day-end">
  <h2>{TEXTS.dayEnd.title}</h2>

  {#if report}
    {#if report.unlockedDungeonId}
      <div class="card unlocked">
        <p class="line unlocked-text">{fillText(TEXTS.dayEnd.dungeonUnlocked, { dungeon: getDungeonName(report.unlockedDungeonId) })}</p>
      </div>
    {/if}

    {#if report.raid}
      {@const raid = report.raid}
      <div class="card raid">
        {#if raid.attempts.length === 0}
          <p class="line">{TEXTS.dayEnd.raidAllDown}</p>
        {:else}
          {#each raid.attempts as attempt (attempt.bossId)}
            {#if attempt.won}
              <p class="line good">{fillText(TEXTS.dayEnd.raidWon, { boss: getRaidBossName(attempt.bossId) })}</p>
            {:else}
              <p class="line">{fillText(TEXTS.dayEnd.raidWipe, { boss: getRaidBossName(attempt.bossId), percent: attempt.bossHealthPercent })}</p>
              {#if attempt.bossHealthPercent < attempt.bestHealthPercentBefore}
                <p class="line new-best">{TEXTS.dayEnd.raidNewBest}</p>
              {/if}
            {/if}
            {#if attempt.revealedMechanicId}
              <p class="line">{fillText(TEXTS.dayEnd.raidRevealed, { mechanic: mechanicName(attempt.bossId, attempt.revealedMechanicId) })}</p>
            {/if}
          {/each}
        {/if}
      </div>
    {:else if report.dungeonRun}
      {@const run = report.dungeonRun}
      <div class="card dungeon">
        <p class="line">
          {fillText(TEXTS.dayEnd.encounters, {
            won: run.encountersWon,
            total: encounterCount(run.dungeonId),
          })}
        </p>
        {#if run.bossDefeated}
          <p class="line good">{TEXTS.dayEnd.bossDown}</p>
        {:else if run.battles.length === encounterCount(run.dungeonId)}
          <p class="line">{fillText(TEXTS.dayEnd.wipe, { percent: run.bossHealthPercent })}</p>
        {:else}
          <p class="line">{TEXTS.dayEnd.notReached}</p>
        {/if}
      </div>
    {:else}
      <div class="card">
        <p class="line">{TEXTS.dayEnd.noDungeon}</p>
      </div>
    {/if}

    <KillTicker kills={gameState.todayKills} />

    {#if report.chest}
      {@const chest = report.chest}
      <div
        class="card chest"
        class:rare={chest.item.rarity === 'purple' || chest.item.rarity === 'orange'}
        style:--rarity="var(--rarity-{chest.item.rarity})"
      >
        <h3>{TEXTS.dayEnd.chest}</h3>
        <p class="line">
          {fillText(TEXTS.dayEnd.chestItem, {
            slot: TEXTS.slots[chest.item.slot],
            rarity: rarityName(chest.item.rarity),
            itemLevel: chest.item.itemLevel,
          })}
        </p>
        {#if chest.recipientId}
          <p class="line">
            {fillText(TEXTS.dayEnd.chestFor, {
              upgrade: chest.upgrade,
              name: findHero(chest.recipientId)?.name ?? '',
            })}
          </p>
        {:else}
          <p class="line">{TEXTS.dayEnd.chestGifted}</p>
        {/if}
      </div>
    {/if}

    {#each gameState.lootPicks as pick (pick.item.id)}
      <div
        class="card chest"
        class:rare={pick.item.rarity === 'purple' || pick.item.rarity === 'orange'}
        style:--rarity="var(--rarity-{pick.item.rarity})"
      >
        <p class="line">
          {fillText(TEXTS.dayEnd.raidLootPick, {
            slot: TEXTS.slots[pick.item.slot],
            rarity: rarityName(pick.item.rarity),
            itemLevel: pick.item.itemLevel,
          })}
        </p>
        {#if pick.recipientId}
          <p class="line">
            {fillText(TEXTS.dayEnd.chestFor, {
              upgrade: pick.upgrade,
              name: findHero(pick.recipientId)?.name ?? '',
            })}
          </p>
        {:else}
          <p class="line">{TEXTS.dayEnd.chestGifted}</p>
        {/if}
      </div>
    {/each}

    <div class="list">
      {#each report.heroes as result (result.heroId)}
        {@const hero = findHero(result.heroId)}
        {#if hero}
          <div class="hero-day">
            <div class="hero-line">
              <span class="task">{taskText(result)}</span>
              <span class="xp">{fillText(TEXTS.dayEnd.xpGained, { xp: result.xpGained })}</span>
            </div>
            {#if result.levelAfter > result.levelBefore}
              <p class="level-up">
                {fillText(TEXTS.dayEnd.levelUp, { from: result.levelBefore, to: result.levelAfter })}
              </p>
            {/if}
            <HeroCard {hero} />
          </div>
        {/if}
      {/each}
    </div>
  {/if}

  <button onclick={() => gameState.show('group')}>{TEXTS.dayEnd.next}</button>
</section>

<style>
  .day-end { display: flex; flex-direction: column; gap: 12px; }
  h2 { margin: 0; color: var(--wood); }
  h3 { margin: 0 0 6px; color: var(--wood); }
  .line { margin: 0; }
  .good { color: var(--green); }
  .chest { border-color: var(--rarity); animation: chest-open 0.5s ease-out; }
  .chest.rare { box-shadow: 0 0 6px var(--rarity); animation: chest-open 0.5s ease-out, chest-glow 1.2s ease-out; }
  .unlocked { border-color: var(--sun); animation: chest-open 0.5s ease-out; }
  .unlocked-text { font-weight: 700; color: var(--green); }
  @keyframes chest-open {
    0% { transform: scale(0.85); opacity: 0; }
    60% { transform: scale(1.05); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes chest-glow {
    0% { box-shadow: 0 0 6px var(--rarity); }
    50% { box-shadow: 0 0 16px var(--rarity); }
    100% { box-shadow: 0 0 6px var(--rarity); }
  }
  @media (prefers-reduced-motion: reduce) {
    .chest { animation: none; }
    .chest.rare { animation: none; box-shadow: 0 0 6px var(--rarity); }
    .unlocked { animation: none; }
  }
  .list { display: flex; flex-direction: column; gap: 14px; }
  .hero-day { display: flex; flex-direction: column; gap: 6px; }
  .hero-line { display: flex; justify-content: space-between; font-size: 14px; }
  .task { font-weight: 700; color: var(--wood); }
  .xp { color: var(--text-soft); }
  .level-up,
  .new-best { margin: 0; font-weight: 700; color: var(--sun); }
  button {
    font: inherit;
    font-weight: 700;
    width: 100%;
    background: var(--green);
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 12px;
    cursor: pointer;
  }
</style>
