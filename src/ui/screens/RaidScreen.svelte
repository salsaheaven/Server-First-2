<!-- RaidScreen: der Raid-Bildschirm vor „Tag beenden“ an Samstag und Sonntag.
     Zeigt den nächsten Boss, den besten Versuch, die aufgedeckten Mechaniken und die Taktik-Wahl.
     Der Bildschirm liest nur aus gameState und ruft nur dessen Methoden auf. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import ApplicantPanel from '../components/ApplicantPanel.svelte';
  import ChatPanel from '../components/ChatPanel.svelte';
  import HeroCard from '../components/HeroCard.svelte';
  import RankingPanel from '../components/RankingPanel.svelte';
  import { gameState } from '../gameState.svelte';
  import { fillText, getTacticHint } from '../views';
</script>

<section class="raid-screen">
  <ChatPanel />
  <ApplicantPanel />
  <RankingPanel />
  {#if gameState.raidStatus}
    {@const status = gameState.raidStatus}

    <!-- 1. Boss-Karte: welcher Boss ist dran und wie weit ist man gekommen. -->
    <div class="card boss">
      <p class="title">
        {fillText(TEXTS.raid.title, { raid: status.raidName, number: status.bossNumber })}
      </p>
      <h2>{status.bossName}</h2>

      {#if status.wipes === 0 && !status.everKilled}
        <p class="soft">{TEXTS.raid.neverTried}</p>
      {:else}
        <div class="boss-bar-row">
          <div
            class="boss-bar"
            role="progressbar"
            aria-valuenow={status.bestHealthPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={fillText(TEXTS.raid.best, { percent: status.bestHealthPercent })}
          >
            <div class="boss-fill" style:width="{status.bestHealthPercent}%"></div>
          </div>
          <span class="best">{fillText(TEXTS.raid.best, { percent: status.bestHealthPercent })}</span>
        </div>
        {#if status.everKilled}
          <p class="killed">{TEXTS.raid.killedBefore}</p>
        {/if}
        {#if status.wipes > 0}
          <p class="soft small">{fillText(TEXTS.raid.wipes, { count: status.wipes })}</p>
        {/if}
      {/if}
    </div>

    <!-- 2. Mechaniken: bekannte Namen, verdeckte bleiben „???“. -->
    <div class="mechanics">
      <h3>{TEXTS.raid.mechanics}</h3>
      <div class="badges">
        {#each status.mechanics as mechanic (mechanic.id)}
          <span class="badge" class:hidden={mechanic.name === undefined}>
            {mechanic.name ?? TEXTS.raid.hiddenMechanic}
          </span>
        {/each}
      </div>
      {#if status.mechanics.some((mechanic) => mechanic.name === undefined)}
        <p class="soft small">{TEXTS.raid.mechanicsHint}</p>
      {/if}
    </div>

    <!-- 3. Taktik: ohne Taktik oder eine der wählbaren Taktiken. -->
    <div class="tactics">
      <h3>{TEXTS.raid.tactic}</h3>
      <button
        class="card tactic"
        class:selected={gameState.tacticId === undefined}
        onclick={() => gameState.chooseTactic(undefined)}
      >
        <strong>{TEXTS.raid.noTactic}</strong>
      </button>
      {#each status.tactics as tactic (tactic.id)}
        <button
          class="card tactic"
          class:selected={gameState.tacticId === tactic.id}
          onclick={() => gameState.chooseTactic(tactic.id)}
        >
          <strong>{tactic.name}</strong>
          <span class="soft small">{getTacticHint(tactic.id)}</span>
        </button>
      {/each}
      {#if status.tactics.length === 2}
        <p class="soft small">{TEXTS.raid.bossTacticHint}</p>
      {/if}
    </div>

    <!-- 4. Aufstellung: die eigenen Helden, die in den Raid gehen. -->
    <div class="lineup">
      <p class="label">{TEXTS.raid.lineup}</p>
      <p class="soft small">{TEXTS.raid.guestsHint}</p>
      <div class="heroes">
        {#each gameState.heroes as hero (hero.id)}
          <HeroCard {hero} />
        {/each}
      </div>
    </div>
  {:else}
    <!-- Diese Woche liegen alle Bosse: nur eine kurze Karte. -->
    <div class="card">
      <p>{TEXTS.raid.allDown}</p>
    </div>
  {/if}
</section>

<style>
  .raid-screen {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  h2 {
    margin: 0 0 8px;
    color: var(--wood);
  }

  h3 {
    margin: 0 0 8px;
    color: var(--wood);
  }

  .title {
    margin: 0 0 4px;
    font-size: 13px;
    color: var(--text-soft);
  }

  .soft {
    color: var(--text-soft);
  }

  .small {
    font-size: 13px;
  }

  .boss-bar-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .boss-bar {
    flex: 1 1 120px;
    height: 18px;
    background: var(--bg);
    border: 2px solid var(--wood);
    border-radius: 999px;
    overflow: hidden;
  }

  .boss-fill {
    height: 100%;
    background: var(--hit);
    border-radius: 999px;
    transition: width 0.8s ease-out;
  }

  .best {
    font-size: 13px;
    color: var(--text-soft);
  }

  .killed {
    margin: 8px 0 0;
    color: var(--green);
    font-weight: 700;
  }

  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .badge {
    padding: 4px 10px;
    border: 2px solid var(--wood);
    border-radius: 999px;
    background: var(--card);
    font-size: 13px;
    font-weight: 700;
  }

  .badge.hidden {
    border-color: var(--text-soft);
    color: var(--text-soft);
  }

  .tactics {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .tactic {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    width: 100%;
    min-height: 44px;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }

  .tactic.selected {
    border-color: var(--green);
    box-shadow: 0 0 0 3px var(--green);
  }

  .label {
    margin: 0 0 4px;
    font-size: 13px;
    color: var(--text-soft);
  }

  .heroes {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 8px;
  }
</style>
