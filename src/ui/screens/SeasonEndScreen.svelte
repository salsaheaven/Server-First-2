<!-- SeasonEndScreen: der freundliche Abschluss nach dem letzten Tag der Saison.
     Zeigt OmaGerdas Worte, wie der Raid lief und wie stark die Gilde geworden ist.
     Der Bildschirm liest nur aus gameState und ruft nur dessen Methoden auf. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import HeroCard from '../components/HeroCard.svelte';
  import RankingPanel from '../components/RankingPanel.svelte';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';

  // Der Raid gilt als geschafft, wenn kein Boss mehr offen ist oder der Boss schon einmal lag.
  const raidKilled = $derived(
    gameState.raidStatus === undefined || gameState.raidStatus.everKilled,
  );
</script>

<section class="season-end">
  <h2>{TEXTS.seasonEnd.title}</h2>

  <!-- OmaGerdas Zeile mit weichem Hintergrund wie im Gilden-Chat. -->
  <div class="card oma">
    <p>{TEXTS.seasonEnd.oma}</p>
  </div>

  <!-- Das Raid-Ergebnis: geschafft oder der beste Versuch in Prozent. -->
  <div class="card">
    {#if raidKilled}
      <p class="good">{TEXTS.seasonEnd.raidKilled}</p>
    {:else if gameState.raidStatus}
      <p>{fillText(TEXTS.seasonEnd.raidBest, { percent: gameState.raidStatus.bestHealthPercent })}</p>
    {/if}
  </div>

  <!-- Alle Helden der Gilde als Karten. -->
  <div class="heroes">
    <p class="label">{TEXTS.seasonEnd.heroes}</p>
    {#each gameState.heroes as hero (hero.id)}
      <HeroCard {hero} />
    {/each}
  </div>

  <RankingPanel />

  <button onclick={() => gameState.newSeason()}>{TEXTS.app.newSeason}</button>
</section>

<style>
  .season-end {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  h2 { margin: 0; color: var(--wood); }
  p { margin: 0; }
  .oma { background: var(--bg); }
  .good { color: var(--green); font-weight: 700; }
  .heroes {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .label {
    font-size: 13px;
    color: var(--text-soft);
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
