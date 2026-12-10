<!-- SheetAbilities: die 3 Fähigkeiten im Helden-Steckbrief, jede mit einem Satz Erklärung und Abklingzeit.
     Der Konter ist gelb umrandet und nennt, welche Boss-Mechanik er stoppt (z.B. „Unterbrechen“). -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import type { SheetAbilityView } from '../heroSheetView';

  interface Props {
    abilities: SheetAbilityView[];
  }

  let { abilities }: Props = $props();
</script>

<section>
  <h3>{TEXTS.heroSheet.abilitiesTitle}</h3>
  <ul>
    {#each abilities as ability (ability.name)}
      <li class:counter={ability.kind === 'counter'}>
        <div class="head">
          <strong>{ability.name}</strong>
          {#if ability.counterName}
            <span class="badge">{ability.counterName}</span>
          {:else}
            <span class="soft">{ability.kindName}</span>
          {/if}
        </div>
        <p>{ability.description}</p>
        <span class="soft">{ability.cooldownText}</span>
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
    background: var(--bg);
    border-radius: 10px;
    padding: 8px 10px;
  }

  li.counter {
    box-shadow: inset 0 0 0 2px var(--sun);
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .badge {
    background: var(--sun);
    color: var(--text);
    border-radius: 999px;
    padding: 1px 10px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }

  p {
    margin: 2px 0;
    font-size: 14px;
  }

  .soft {
    font-size: 12px;
    color: var(--text-soft);
  }
</style>
