<!-- XpBar: ein EP-Balken, der sich weich füllt: beim Erscheinen von leer bis zum Wert und danach bei jeder Änderung.
     value = aktuelle EP, max = EP bis zum nächsten Level (0 = Max-Level, Balken voll). -->
<script lang="ts">
  interface Props {
    value: number;
    max: number;
    label?: string;
  }

  let { value, max, label = '' }: Props = $props();

  // Füllstand in Prozent (0 bis 100).
  const percent = $derived(max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 100);

  // Angezeigter Füllstand: startet bei 0 und folgt dem echten Wert einen Bildaufbau später,
  // damit sich der Balken sichtbar füllt (die Bewegung macht die CSS-Übergangszeit).
  let shown = $state(0);
  $effect(() => {
    const target = percent;
    const frame = requestAnimationFrame(() => {
      shown = target;
    });
    return () => cancelAnimationFrame(frame);
  });
</script>

<div class="xp-bar" role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
  <div class="fill" style:width="{shown}%"></div>
  {#if label}
    <span class="label">{label}</span>
  {/if}
</div>

<style>
  .xp-bar {
    position: relative;
    height: 18px;
    background: var(--bg);
    border: 2px solid var(--wood);
    border-radius: 999px;
    overflow: hidden;
  }

  .fill {
    height: 100%;
    background: var(--sun);
    border-radius: 999px;
    transition: width 0.8s ease-out;
  }

  .label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--text);
  }
</style>
