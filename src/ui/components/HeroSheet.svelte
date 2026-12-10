<!-- HeroSheet: der Steckbrief eines Helden als Fenster über dem Bildschirm (KONZEPT.md, Abschnitt 3.7).
     Zeigt Kopf, Werte, Ausrüstung, Fähigkeiten mit Erklärung, Level-Up-Stufen und „Über mich“.
     Schließen mit dem Knopf, mit Tippen auf den dunklen Hintergrund oder mit Escape. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import type { HeroSheetView } from '../heroSheetView';
  import { fillText } from '../views';
  import SheetAbilities from './SheetAbilities.svelte';
  import SheetEquipment from './SheetEquipment.svelte';
  import XpBar from './XpBar.svelte';

  interface Props {
    sheet: HeroSheetView;
    onclose: () => void;
  }

  let { sheet, onclose }: Props = $props();

  const xpLabel = $derived(
    sheet.xpToNextLevel === 0 ? TEXTS.hero.maxLevel : fillText(TEXTS.hero.xp, { xp: sheet.xp, max: sheet.xpToNextLevel }),
  );

  // Escape schließt den Steckbrief.
  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="backdrop" role="presentation" onclick={onclose}>
  <div
    class="sheet"
    role="dialog"
    aria-modal="true"
    aria-label={fillText(TEXTS.heroSheet.info, { name: sheet.name })}
    style:--rarity="var(--rarity-{sheet.rarity})"
    tabindex="-1"
    onclick={(event) => event.stopPropagation()}
    onkeydown={() => {}}
  >
    <button class="close" onclick={onclose} aria-label={TEXTS.heroSheet.close}>✕</button>

    <header class="head">
      <span class="icon" aria-hidden="true">{sheet.classIcon}</span>
      <div class="names">
        <h2>{sheet.name}</h2>
        <span class="soft">{sheet.className} · {sheet.roleName}</span>
      </div>
      <div class="numbers">
        <strong class="item-level">{fillText(TEXTS.heroSheet.itemLevel, { itemLevel: sheet.itemLevel })}</strong>
        <span class="soft">{fillText(TEXTS.hero.level, { level: sheet.level })}</span>
      </div>
    </header>
    <XpBar value={sheet.xp} max={sheet.xpToNextLevel} label={xpLabel} />

    <section>
      <h3>{TEXTS.heroSheet.statsTitle}</h3>
      <dl class="stats">
        <div><dt>{TEXTS.heroSheet.health}</dt><dd>{sheet.health}</dd></div>
        <div><dt>{TEXTS.heroSheet.power}</dt><dd>{sheet.power}</dd></div>
        <div><dt>{TEXTS.heroSheet.armor}</dt><dd>{sheet.armor}</dd></div>
        <div><dt>{TEXTS.heroSheet.crit}</dt><dd>{fillText(TEXTS.heroSheet.critValue, { percent: sheet.critPercent })}</dd></div>
      </dl>
    </section>

    <SheetEquipment slots={sheet.equipment} />
    <SheetAbilities abilities={sheet.abilities} />

    <section>
      <h3>{TEXTS.heroSheet.levelUpsTitle}</h3>
      <ul class="level-ups">
        {#each sheet.levelUps as step (step.level)}
          <li class:reached={step.reached}>{fillText(TEXTS.heroSheet.levelUpStep, { level: step.level })}</li>
        {/each}
      </ul>
      <p class="soft small">{TEXTS.heroSheet.levelUpHint}</p>
    </section>

    <section>
      <h3>{TEXTS.heroSheet.aboutTitle}</h3>
      <p class="lore">{sheet.lore}</p>
    </section>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: var(--shadow);
    backdrop-filter: blur(2px);
    display: flex;
    justify-content: center;
    align-items: flex-start;
    overflow-y: auto;
    padding: 16px 12px;
  }

  .sheet {
    position: relative;
    width: 100%;
    max-width: 440px;
    background: var(--card);
    border: 3px solid var(--rarity);
    border-radius: var(--radius);
    box-shadow: 0 4px 0 var(--shadow);
    padding: 16px;
    outline: none;
  }

  .close {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: var(--bg);
    color: var(--text);
    font-size: 18px;
    cursor: pointer;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 36px 8px 0;
  }

  .icon {
    font-size: 36px;
  }

  .names {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  h2 {
    margin: 0;
    font-size: 20px;
    overflow-wrap: anywhere;
  }

  h3 {
    margin: 16px 0 6px;
    font-size: 16px;
    color: var(--wood);
  }

  .numbers {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }

  .item-level {
    color: var(--wood);
  }

  .soft {
    font-size: 13px;
    color: var(--text-soft);
  }

  .small {
    font-size: 12px;
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin: 0;
  }

  .stats div {
    background: var(--bg);
    border-radius: 10px;
    padding: 6px 4px;
    text-align: center;
  }

  dt {
    font-size: 12px;
    color: var(--text-soft);
  }

  dd {
    margin: 0;
    font-weight: 700;
    font-size: 17px;
  }

  .level-ups {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .level-ups li {
    border: 2px dashed var(--rarity-white);
    border-radius: 999px;
    padding: 2px 12px;
    font-size: 13px;
    color: var(--text-soft);
  }

  .level-ups li.reached {
    border-style: solid;
    border-color: var(--sun);
    color: var(--text);
    font-weight: 600;
  }

  .lore {
    margin: 0;
    font-style: italic;
  }
</style>
