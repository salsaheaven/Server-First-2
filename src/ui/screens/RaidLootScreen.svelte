<!-- RaidLootScreen: die Beute „1 aus 3“ nach einem Boss-Kill (VORLÄUFIG, wird in einem eigenen Ticket fertig gebaut).
     Ein Klick vergibt Item und Empfänger. Liest nur aus gameState. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';
</script>

<section>
  {#if gameState.raidLoot}
    <h2>{fillText(TEXTS.raidLoot.title, { boss: gameState.raidLoot.bossName })}</h2>
    {#each gameState.raidLoot.offers as offer, index (offer.item.id)}
      <button onclick={() => gameState.chooseRaidLoot(index)}>
        {fillText(TEXTS.raidLoot.card, { slot: TEXTS.slots[offer.item.slot], itemLevel: offer.item.itemLevel })}
      </button>
    {/each}
  {/if}
</section>
