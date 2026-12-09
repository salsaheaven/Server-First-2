<!-- DayEndScreen: der Tagesabschluss nach „Tag beenden“.
     Zeigt, wie der Dungeon lief, was in der Kiste war und wie viele EP jeder Held bekommen hat.
     Der Bildschirm liest nur aus gameState und ruft nur dessen Methoden auf. -->
<script lang="ts">
  import type { HeroDayResult, RarityId } from '../../core/types';
  import { DUNGEONS } from '../../data/dungeons';
  import { RARITIES } from '../../data/rarities';
  import { TEXTS } from '../../data/texts';
  import HeroCard from '../components/HeroCard.svelte';
  import { gameState } from '../gameState.svelte';
  import { fillText, type HeroView } from '../views';

  // Der Tagesbericht kann fehlen, wenn noch kein Tag beendet wurde.
  const report = $derived(gameState.lastReport);

  // Sucht die Anzeige-Daten eines Helden aus dem Kader.
  function findHero(heroId: string): HeroView | undefined {
    return gameState.heroes.find((hero) => hero.id === heroId);
  }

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

  // Der Text, was ein Held an diesem Tag gemacht hat.
  function taskText(result: HeroDayResult): string {
    return result.task === 'dungeon' ? TEXTS.dayEnd.dungeon : TEXTS.dayEnd.training;
  }
</script>

<section class="day-end">
  <h2>{TEXTS.dayEnd.title}</h2>

  {#if report}
    {#if report.dungeonRun}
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

    {#if report.chest}
      {@const chest = report.chest}
      <div class="card chest" style:--rarity="var(--rarity-{chest.item.rarity})">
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
  .day-end {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    margin: 0;
    color: var(--wood);
  }

  h3 {
    margin: 0 0 6px;
    color: var(--wood);
  }

  .line {
    margin: 0;
  }

  .good {
    color: var(--green);
  }

  .chest {
    border-color: var(--rarity);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .hero-day {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .hero-line {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
  }

  .task {
    font-weight: 700;
    color: var(--wood);
  }

  .xp {
    color: var(--text-soft);
  }

  .level-up {
    margin: 0;
    font-weight: 700;
    color: var(--sun);
  }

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
