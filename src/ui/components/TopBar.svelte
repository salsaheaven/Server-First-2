<!-- TopBar: die Kopfleiste, die immer oben sichtbar ist.
     Sie zeigt Tag, Wochentag und Woche, am Wochenende das Abzeichen „Raid-Tag“
     und den großen Knopf „Tag beenden“. Ist die Saison vorbei, erscheint stattdessen
     der Hinweis und der Knopf „Neue Saison starten“. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';
</script>

<header class="card top-bar">
  <div class="info">
    <strong>{fillText(TEXTS.topBar.day, { day: gameState.day })} · {TEXTS.weekdays[gameState.weekday]}</strong>
    <div class="meta">
      <span class="soft">{fillText(TEXTS.topBar.week, { week: gameState.week })}</span>
      {#if gameState.raidDay}
        <span class="badge">{TEXTS.topBar.raidDay}</span>
      {/if}
    </div>
  </div>

  {#if gameState.seasonOver}
    <div class="season-over">
      <span class="soft">{TEXTS.topBar.seasonOver}</span>
      <button class="new-season" onclick={() => gameState.newSeason()}>{TEXTS.app.newSeason}</button>
    </div>
  {:else}
    <button class="end-day" disabled={gameState.raidLoot !== undefined || gameState.screen === 'battle'} onclick={() => gameState.endDay()}>{TEXTS.topBar.endDay}</button>
  {/if}
</header>

<style>
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  .info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .soft {
    font-size: 13px;
    color: var(--text-soft);
  }

  .badge {
    font-size: 12px;
    font-weight: 700;
    color: var(--text);
    background: var(--sun);
    border-radius: 999px;
    padding: 1px 8px;
  }

  .season-over {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
    text-align: right;
  }

  button {
    font: inherit;
    font-weight: 700;
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 10px 16px;
    min-height: 44px;
    box-shadow: 0 3px 0 var(--shadow);
    cursor: pointer;
  }

  .end-day {
    background: var(--green);
  }

  /* Gesperrt, solange Raid-Beute wartet. */
  .end-day:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .new-season {
    background: var(--wood);
  }
</style>
