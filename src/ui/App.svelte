<!-- App: der oberste Bildschirm. Zeigt vorerst nur eine Begrüßung,
     bis die ersten Bildschirme des Vertical Slice gebaut sind. -->
<script lang="ts">
  import { TEXTS } from '../data/texts';
</script>

<main>
  <div class="card">
    <h1>{TEXTS.app.title}</h1>
    <p class="subtitle">{TEXTS.app.subtitle}</p>
    <p>{TEXTS.app.comingSoon}</p>
  </div>
</main>

<style>
  main {
    max-width: 480px;
    margin: 0 auto;
    padding: 24px 16px;
  }

  h1 {
    margin: 0 0 4px;
    color: var(--wood);
  }

  .subtitle {
    margin: 0 0 16px;
    color: var(--text-soft);
  }
</style>
