<!-- GroupScreen: der Bildschirm zum Aufstellen der Gruppe.
     Vorläufige Fassung aus dem UI-Gerüst: zeigt den Kader und stellt mit einem Knopf die Startgruppe auf.
     Das echte Auswählen folgt im Ticket „Gruppen-Bildschirm“. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import HeroCard from '../components/HeroCard.svelte';
  import { gameState } from '../gameState.svelte';

  // Vorläufig: alle Helden des Kaders als Gruppe für die Moosgrotte (die Startgruppe passt genau).
  function setWholeRoster(): void {
    const assignment = { heroIds: gameState.heroes.map((hero) => hero.id), dungeonId: 'moosgrotte' };
    if (gameState.checkGroup(assignment) === undefined) {
      gameState.setGroup(assignment);
    }
  }
</script>

<section class="group-screen">
  <p>{gameState.group === undefined ? TEXTS.group.none : TEXTS.group.active}</p>
  {#if gameState.group === undefined}
    <button onclick={setWholeRoster}>{TEXTS.group.confirm}</button>
  {/if}
  <div class="list">
    {#each gameState.heroes as hero (hero.id)}
      <HeroCard {hero} selected={gameState.group?.heroIds.includes(hero.id) ?? false} />
    {/each}
  </div>
</section>

<style>
  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 12px;
  }

  button {
    font: inherit;
    background: var(--wood);
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 8px 14px;
    cursor: pointer;
  }
</style>
