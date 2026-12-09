<!-- TopBar: die Kopfleiste mit Tag, Wochentag, Woche und dem Knopf „Tag beenden“.
     Vorläufige Fassung aus dem UI-Gerüst; die fertige Kopfleiste folgt in einem eigenen Ticket. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';
</script>

<header class="card top-bar">
  <div>
    <strong>{fillText(TEXTS.topBar.day, { day: gameState.day })} · {TEXTS.weekdays[gameState.weekday]}</strong>
    <span class="soft">{fillText(TEXTS.topBar.week, { week: gameState.week })}</span>
  </div>
  {#if gameState.seasonOver}
    <span>{TEXTS.topBar.seasonOver}</span>
  {:else}
    <button onclick={() => gameState.endDay()}>{TEXTS.topBar.endDay}</button>
  {/if}
</header>

<style>
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .soft {
    display: block;
    font-size: 13px;
    color: var(--text-soft);
  }

  button {
    font: inherit;
    font-weight: 700;
    background: var(--green);
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 10px 16px;
    box-shadow: 0 3px 0 var(--shadow);
    cursor: pointer;
  }
</style>
