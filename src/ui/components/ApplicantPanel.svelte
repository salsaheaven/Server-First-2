<!-- ApplicantPanel: zeigt die Bewerber der Woche (KONZEPT.md, Abschnitt 3.3).
     Jeder Bewerber erscheint als Heldenkarte mit einem Knopf „Aufnehmen“.
     Ist der Kader voll, sind die Knöpfe gesperrt. Ohne Bewerber steht nur ein kurzer Hinweis da.
     Montags ist die Leiste offen, an den anderen Tagen zugeklappt und über einen kleinen Knopf zu öffnen. -->
<script lang="ts">
  import { APPLICANT_RULES } from '../../data/applicants';
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { playSound } from '../sound';
  import { fillText } from '../views';
  import HeroCard from './HeroCard.svelte';

  // Montags sind die Bewerber neu, deshalb ist die Leiste dann offen.
  let open = $state(gameState.weekday === 'monday');

  // Nimmt einen Bewerber in den Kader auf und spielt dabei einen kurzen Klick-Klang.
  function hire(applicantId: string): void {
    gameState.hireApplicant(applicantId);
    playSound('click');
  }
</script>

<div class="card applicants">
  <div class="head">
    <p class="title">{TEXTS.applicants.title}</p>
    <span class="roster">
      {fillText(TEXTS.applicants.roster, { count: gameState.heroes.length, max: APPLICANT_RULES.maxRoster })}
    </span>
    <button class="toggle" aria-expanded={open} onclick={() => (open = !open)}>
      {open ? TEXTS.applicants.hide : TEXTS.applicants.show}
    </button>
  </div>

  {#if open}
    <p class="hint">{gameState.rosterFull ? TEXTS.applicants.full : TEXTS.applicants.hint}</p>

    {#if gameState.applicants.length === 0}
      <p class="none">{TEXTS.applicants.none}</p>
    {:else}
      <div class="list">
        {#each gameState.applicants as applicant (applicant.id)}
          <div class="applicant">
            <HeroCard hero={applicant} />
            <button class="hire" disabled={gameState.rosterFull} onclick={() => hire(applicant.id)}>
              {TEXTS.applicants.hire}
            </button>
          </div>
        {/each}
      </div>
    {/if}
  {:else}
    <p class="waiting">
      {gameState.applicants.length === 0
        ? TEXTS.applicants.none
        : fillText(TEXTS.applicants.waiting, { count: gameState.applicants.length })}
    </p>
  {/if}
</div>

<style>
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 8px;
  }

  .title {
    margin: 0;
    font-size: 13px;
    color: var(--text-soft);
  }

  .roster {
    font-size: 13px;
    color: var(--text-soft);
  }

  .toggle {
    font: inherit;
    font-size: 13px;
    border: none;
    padding: 0;
    background: none;
    color: var(--wood);
    text-decoration: underline;
    cursor: pointer;
  }

  .hint,
  .none,
  .waiting {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--text-soft);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 10px;
  }

  .applicant {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .hire {
    font: inherit;
    font-weight: 700;
    width: 100%;
    border: none;
    border-radius: var(--radius);
    padding: 10px;
    background: var(--green);
    color: var(--card);
    cursor: pointer;
  }

  .hire:disabled {
    background: var(--rarity-white);
    color: var(--text-soft);
    cursor: not-allowed;
  }
</style>
