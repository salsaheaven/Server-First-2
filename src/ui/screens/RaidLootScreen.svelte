<!-- RaidLootScreen: die Beute „1 aus 3“ nach einem Raid-Boss-Kill (KONZEPT.md, Abschnitt 5.3).
     Jede Karte zeigt das Item und für wen es das größte Upgrade ist.
     Ein Klick vergibt Item und Empfänger. Der Bildschirm liest nur aus gameState. -->
<script lang="ts">
  import type { RarityId } from '../../core/types';
  import { RARITIES } from '../../data/rarities';
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { playSound } from '../sound';
  import { fillText } from '../views';

  // Anzeigename einer Seltenheit (z.B. „Blau“).
  function rarityName(rarityId: RarityId): string {
    const rarity = RARITIES.find((entry) => entry.id === rarityId);
    return rarity ? rarity.name : rarityId;
  }

  // Name des Helden, der das Item bekäme (leer, wenn er nicht mehr im Kader ist).
  function heroName(heroId: string): string {
    return gameState.heroes.find((hero) => hero.id === heroId)?.name ?? '';
  }
</script>

<section class="raid-loot">
  {#if gameState.raidLoot}
    <h2>{fillText(TEXTS.raidLoot.title, { boss: gameState.raidLoot.bossName })}</h2>
    <p class="hint">{TEXTS.raidLoot.hint}</p>

    {#each gameState.raidLoot.offers as offer, index (offer.item.id)}
      <div
        class="card loot-card"
        class:orange={offer.item.rarity === 'orange'}
        style:--rarity="var(--rarity-{offer.item.rarity})"
      >
        <div class="top">
          <span class="rarity">{rarityName(offer.item.rarity)}</span>
          <span class="item">
            {fillText(TEXTS.raidLoot.card, {
              slot: TEXTS.slots[offer.item.slot],
              itemLevel: offer.item.itemLevel,
            })}
          </span>
        </div>

        {#if offer.bestRecipientId}
          <p class="for">
            {fillText(TEXTS.raidLoot.cardFor, {
              upgrade: offer.upgrade,
              name: heroName(offer.bestRecipientId),
            })}
          </p>
        {:else}
          <p class="for nobody">{TEXTS.raidLoot.cardNobody}</p>
        {/if}

        <button onclick={() => { playSound('chest'); gameState.chooseRaidLoot(index); }}>{TEXTS.raidLoot.choose}</button>
      </div>
    {/each}
  {/if}
</section>

<style>
  .raid-loot {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    margin: 0;
    color: var(--wood);
  }

  .hint {
    margin: 0;
    color: var(--text-soft);
  }

  .loot-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-color: var(--rarity);
  }

  /* Orange darf auffallen: ein weicher Schatten in seiner Farbe, ohne Animation. */
  .orange {
    box-shadow: 0 4px 12px var(--rarity-orange);
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
  }

  .rarity {
    color: var(--rarity);
    font-weight: 700;
  }

  .item {
    color: var(--text);
  }

  .for {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
  }

  .nobody {
    color: var(--text-soft);
    font-weight: 400;
  }

  button {
    font: inherit;
    font-weight: 700;
    width: 100%;
    min-height: 44px;
    background: var(--green);
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 12px;
    cursor: pointer;
  }
</style>
