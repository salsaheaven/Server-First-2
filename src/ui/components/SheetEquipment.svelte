<!-- SheetEquipment: die 3 Ausrüstungsplätze im Helden-Steckbrief, jeder mit Seltenheit, Item-Level und Zusatzwerten.
     Ein leerer Platz zeigt „—“. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import type { SheetSlotView } from '../heroSheetView';
  import { fillText } from '../views';

  interface Props {
    slots: SheetSlotView[];
  }

  let { slots }: Props = $props();
</script>

<section>
  <h3>{TEXTS.heroSheet.equipmentTitle}</h3>
  <ul>
    {#each slots as slot (slot.slotName)}
      <li style:--item="var(--rarity-{slot.rarity ?? 'white'})">
        <span class="slot-name">{slot.slotName}</span>
        {#if slot.itemLevel === undefined}
          <span class="soft">{TEXTS.heroSheet.emptySlot}</span>
        {:else}
          <span class="item">
            <strong>{fillText(TEXTS.heroSheet.itemLevel, { itemLevel: slot.itemLevel })}</strong>
            <span class="soft">{slot.rarityName}{slot.extras ? ` · ${slot.extras}` : ''}</span>
          </span>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  h3 {
    margin: 16px 0 6px;
    font-size: 16px;
    color: var(--wood);
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border-left: 5px solid var(--item);
    background: var(--bg);
    border-radius: 8px;
    padding: 6px 10px;
  }

  .slot-name {
    font-weight: 600;
  }

  .item {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }

  .soft {
    font-size: 13px;
    color: var(--text-soft);
  }
</style>
