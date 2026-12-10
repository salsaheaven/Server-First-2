<!-- RaidScreen: der Raid-Bildschirm vor „Tag beenden“ an Samstag und Sonntag (VORLÄUFIG, wird in einem eigenen Ticket fertig gebaut).
     Zeigt den nächsten Boss und lässt die Taktik wählen. Liest nur aus gameState. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';
</script>

<section>
  {#if gameState.raidStatus}
    {@const status = gameState.raidStatus}
    <h2>{fillText(TEXTS.raid.title, { raid: status.raidName, number: status.bossNumber })}: {status.bossName}</h2>
    <p>{status.wipes === 0 ? TEXTS.raid.neverTried : fillText(TEXTS.raid.best, { percent: status.bestHealthPercent })}</p>
    <p>{TEXTS.raid.tactic}:</p>
    <button onclick={() => gameState.chooseTactic(undefined)}>{gameState.tacticId === undefined ? '✔ ' : ''}{TEXTS.raid.noTactic}</button>
    {#each status.tactics as tactic (tactic.id)}
      <button onclick={() => gameState.chooseTactic(tactic.id)}>{gameState.tacticId === tactic.id ? '✔ ' : ''}{tactic.name}</button>
    {/each}
  {:else}
    <p>{TEXTS.raid.allDown}</p>
  {/if}
</section>
