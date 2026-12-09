<!-- DayEndScreen: der Tagesabschluss nach „Tag beenden“.
     Vorläufige Fassung aus dem UI-Gerüst: zeigt die Helden mit ihren EP-Balken und einen Knopf „Weiter“.
     Kampfergebnis, Kiste und Level-Ups folgen im Ticket „Tagesabschluss“. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import HeroCard from '../components/HeroCard.svelte';
  import { gameState } from '../gameState.svelte';
</script>

<section class="day-end">
  <h2>{TEXTS.dayEnd.title}</h2>
  <div class="list">
    {#each gameState.heroes as hero (hero.id)}
      <HeroCard {hero} />
    {/each}
  </div>
  <button onclick={() => gameState.show('group')}>{TEXTS.dayEnd.next}</button>
</section>

<style>
  h2 {
    margin: 0 0 12px;
    color: var(--wood);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
  }

  button {
    font: inherit;
    font-weight: 700;
    width: 100%;
    background: var(--green);
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 12px;
    cursor: pointer;
  }
</style>
