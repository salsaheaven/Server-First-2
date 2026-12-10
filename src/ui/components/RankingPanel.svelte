<!-- RankingPanel: zeigt die Rangliste des Servers (KONZEPT.md, Abschnitt 8.1).
     Die eigene Gilde ist hervorgehoben, damit man sie sofort findet.
     Der Bildschirm liest nur aus gameState und verändert nichts. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
</script>

<div class="card ranking">
  <p class="title">{TEXTS.rivals.rankingTitle}</p>
  <ol class="list">
    {#each gameState.ranking as entry (entry.guildId)}
      <li class="row" class:player={entry.isPlayer}>
        <span class="guild">{entry.place}. {entry.name}</span>
        <span class="progress">{entry.progress}</span>
      </li>
    {/each}
  </ol>
</div>

<style>
  .title {
    margin: 0 0 8px;
    font-size: 13px;
    color: var(--text-soft);
  }

  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 2px 0;
  }

  .row.player {
    background: var(--sun);
    border-radius: 6px;
    padding: 4px 8px;
    font-weight: 700;
  }

  .guild {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .progress {
    flex-shrink: 0;
    font-size: 13px;
    color: var(--text-soft);
  }
</style>
