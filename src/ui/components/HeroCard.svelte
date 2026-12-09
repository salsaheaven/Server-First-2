<!-- HeroCard: eine Karte mit einem Helden: Klasse, Name, Level, Item-Level und EP-Balken.
     Der Rand leuchtet in der Seltenheit des Helden. Mit onclick wird die Karte antippbar (z.B. zum Auswählen). -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { fillText, type HeroView } from '../views';
  import XpBar from './XpBar.svelte';

  interface Props {
    hero: HeroView;
    selected?: boolean;
    onclick?: () => void;
  }

  let { hero, selected = false, onclick }: Props = $props();

  const xpLabel = $derived(
    hero.isMaxLevel ? TEXTS.hero.maxLevel : fillText(TEXTS.hero.xp, { xp: hero.xp, max: hero.xpToNextLevel }),
  );
</script>

{#snippet content()}
  <div class="head">
    <span class="icon" aria-hidden="true">{hero.classIcon}</span>
    <div class="names">
      <strong>{hero.name}</strong>
      <span class="soft">{hero.className} · {hero.roleName}</span>
    </div>
    <div class="numbers">
      <span class="item-level">{fillText(TEXTS.hero.itemLevel, { itemLevel: hero.itemLevel })}</span>
      <span class="soft">{fillText(TEXTS.hero.level, { level: hero.level })}</span>
    </div>
  </div>
  <XpBar value={hero.xp} max={hero.xpToNextLevel} label={xpLabel} />
{/snippet}

{#if onclick}
  <button class="hero-card" class:selected style:--rarity="var(--rarity-{hero.rarity})" {onclick} aria-pressed={selected}>
    {@render content()}
  </button>
{:else}
  <div class="hero-card" style:--rarity="var(--rarity-{hero.rarity})">
    {@render content()}
  </div>
{/if}

<style>
  .hero-card {
    display: block;
    width: 100%;
    text-align: left;
    font: inherit;
    color: inherit;
    background: var(--card);
    border: 3px solid var(--rarity);
    border-radius: var(--radius);
    box-shadow: 0 3px 0 var(--shadow);
    padding: 10px 12px;
  }

  button.hero-card {
    cursor: pointer;
  }

  .selected {
    background: var(--bg);
    box-shadow: 0 0 0 3px var(--sun);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .icon {
    font-size: 28px;
  }

  .names {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .numbers {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .item-level {
    font-weight: 700;
    color: var(--wood);
  }

  .soft {
    font-size: 13px;
    color: var(--text-soft);
  }
</style>
