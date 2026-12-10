<!-- KillTicker: zeigt die Boss-Kills des Tages aus dem Server-Ticker (KONZEPT.md, Abschnitt 8.1).
     So spürt man das Rennen gegen die anderen Gilden. Ist an einem Tag nichts passiert,
     wird gar nichts angezeigt (auch keine leere Karte). -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import type { KillLineView } from '../rivalViews';

  // Die Ticker-Zeilen des Tages, fertig für die Anzeige.
  let { kills }: { kills: KillLineView[] } = $props();
</script>

{#if kills.length > 0}
  <div class="card ticker">
    <p class="title">{TEXTS.rivals.tickerTitle}</p>
    {#each kills as kill, index (index)}
      <p class="line" class:player={kill.isPlayer}>
        <span class="text">{kill.text}</span>
        {#if kill.serverFirst}
          <span class="server-first">{TEXTS.rivals.serverFirst}</span>
        {/if}
      </p>
    {/each}
  </div>
{/if}

<style>
  .ticker { display: flex; flex-direction: column; gap: 6px; }
  .title {
    margin: 0;
    font-size: 13px;
    color: var(--text-soft);
  }
  .line { margin: 0; }
  .player { font-weight: 700; color: var(--green); }
  .server-first {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 6px;
    font-weight: 700;
    background: var(--sun);
    border-radius: 6px;
  }
</style>
