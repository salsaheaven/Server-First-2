<!-- TopBar: die Kopfleiste, die immer oben sichtbar ist.
     Sie zeigt Tag, Wochentag und Woche, am Wochenende das Abzeichen „Raid-Tag“
     und den großen Knopf „Tag beenden“. Ist die Saison vorbei, erscheint stattdessen
     der Hinweis und der Knopf „Neue Saison starten“. -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { gameState } from '../gameState.svelte';
  import { isMuted, playSound, setMuted } from '../sound';
  import { fillText } from '../views';

  // Ist der Ton gerade aus? Der Startwert kommt aus dem gespeicherten Zustand.
  let muted = $state(isMuted());

  // Schaltet den Ton um und merkt sich die Einstellung im Browser.
  function toggleSound(): void {
    muted = !muted;
    setMuted(muted);
  }

  // Leiser Klick, dann den Tag beenden.
  function endDay(): void {
    playSound('click');
    gameState.endDay();
  }

  // Zeigt die Kopfleiste noch den gerade beendeten Tag? Das ist der Fall, solange
  // Szene, Beute oder Tagesabschluss zu sehen sind und ein Tagesbericht vorliegt.
  // Tag, Wochentag, Woche und das Abzeichen „Raid-Tag“ kommen dann aus dem Bericht.
  const shown = $derived.by(() => {
    const report = gameState.lastReport;
    const finished =
      report !== undefined &&
      (gameState.screen === 'battle' || gameState.screen === 'raidLoot' || gameState.screen === 'dayEnd');
    if (finished) {
      return {
        day: report.day,
        weekday: report.weekday,
        week: report.week,
        raidDay: report.weekday === 'saturday' || report.weekday === 'sunday',
      };
    }
    return {
      day: gameState.day,
      weekday: gameState.weekday,
      week: gameState.week,
      raidDay: gameState.raidDay,
    };
  });
</script>

<header class="card top-bar">
  <div class="info">
    <strong>{fillText(TEXTS.topBar.day, { day: shown.day })} · {TEXTS.weekdays[shown.weekday]}</strong>
    <div class="meta">
      <span class="soft">{fillText(TEXTS.topBar.week, { week: shown.week })}</span>
      {#if shown.raidDay}
        <span class="badge">{TEXTS.topBar.raidDay}</span>
      {/if}
    </div>
  </div>

  {#if gameState.seasonOver}
    <div class="season-over">
      <span class="soft">{TEXTS.topBar.seasonOver}</span>
      <button class="new-season" onclick={() => gameState.newSeason()}>{TEXTS.app.newSeason}</button>
    </div>
  {:else}
    <div class="actions">
      <button
        class="sound"
        aria-label={muted ? TEXTS.topBar.soundOn : TEXTS.topBar.soundOff}
        onclick={toggleSound}
      >{muted ? '🔇' : '🔊'}</button>
      <button class="end-day" disabled={gameState.raidLoot !== undefined || gameState.screen === 'battle'} onclick={endDay}>{TEXTS.topBar.endDay}</button>
    </div>
  {/if}
</header>

<style>
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  .info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  /* Der Tag bleibt in einer Zeile, auch mit der breiteren Pixel-Schrift bei 390 px. */
  .top-bar strong {
    white-space: nowrap;
    font-size: 15px;
  }

  .meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .soft {
    font-size: 13px;
    color: var(--text-soft);
  }

  .badge {
    font-size: 12px;
    font-weight: 700;
    color: var(--text);
    background: var(--sun);
    border-radius: 999px;
    padding: 1px 8px;
  }

  .season-over {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
    text-align: right;
  }

  button {
    font: inherit;
    font-weight: 700;
    color: var(--card);
    border: none;
    border-radius: var(--radius);
    padding: 10px 16px;
    min-height: 44px;
    box-shadow: 0 3px 0 var(--shadow);
    cursor: pointer;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .end-day {
    background: var(--green);
    white-space: nowrap;
  }

  /* Kleiner runder Ton-Knopf, mindestens 44 × 44 px zum guten Antippen. */
  .sound {
    width: 44px;
    height: 44px;
    padding: 0;
    border-radius: 999px;
    background: var(--card);
    color: var(--text);
    border: 2px solid var(--wood);
    box-shadow: none;
    font-size: 20px;
  }

  /* Gesperrt, solange Raid-Beute wartet. */
  .end-day:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .new-season {
    background: var(--wood);
    white-space: nowrap;
  }
</style>
