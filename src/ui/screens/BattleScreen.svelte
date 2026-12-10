<!-- BattleScreen: der Kampf des Tages als kleine Szene (KONZEPT.md, Abschnitte 2 und 11).
     Erscheint nach „Tag beenden“, wenn es einen Kampf gab. Tempo 1x/2x/4x und „Überspringen“;
     ist die Szene vorbei, steht das Ergebnis da und „Weiter“ führt zur Beute bzw. zum Tagesabschluss.
     Die Szene (PixiJS) wird hier nur aufgebaut, abgespielt und beim Verlassen wieder weggeräumt. -->
<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { SCENE_SPEEDS } from '../../data/scene';
  import { TEXTS } from '../../data/texts';
  import { BattleScene, type SceneSpeed } from '../../scene/BattleScene';
  import { getBattleHint } from '../../systems/BattleHint';
  import { buildSceneData } from '../battleView';
  import { gameState } from '../gameState.svelte';
  import { playSound } from '../sound';
  import { fillText } from '../views';

  // Der Kampf steht fest, solange dieser Bildschirm zu sehen ist.
  const dayBattle = gameState.dayBattle;

  let host = $state<HTMLDivElement | undefined>(undefined);
  let finished = $state(false);

  // Der Tipp „Woran es lag“ erscheint erst, wenn die Szene vorbei ist (nach einem Sieg gibt es keinen).
  const battleHint = $derived(finished && dayBattle ? getBattleHint(dayBattle.battle) : undefined);

  let scene: BattleScene | undefined;
  let leaving = false;   // wurde der Bildschirm schon verlassen, bevor die Szene fertig aufgebaut war?
  let soundPlayed = false;   // der Klang kommt nur einmal, egal ob abgespielt oder übersprungen

  // Spielt am Ende der Szene den passenden Raid-Klang. Bei Dungeon-Kämpfen bleibt es still.
  function playEndSound(): void {
    if (soundPlayed) {
      return;
    }
    soundPlayed = true;
    if (gameState.lastReport?.raid === undefined || dayBattle === undefined) {
      return;
    }
    playSound(dayBattle.battle.won ? 'kill' : 'wipe');
  }

  // Baut die Szene auf und spielt sie ab.
  onMount(async () => {
    if (dayBattle === undefined || host === undefined) {
      finished = true;
      return;
    }
    const { fighters, steps } = buildSceneData(dayBattle.battle);
    const created = await BattleScene.create(host, fighters, steps);
    if (leaving) {
      created.destroy();
      return;
    }
    scene = created;
    scene.setSpeed(gameState.battleSpeed);
    await scene.play();
    finished = true;
    playEndSound();
  });

  // Räumt die Szene weg, wenn der Bildschirm verlassen wird.
  onDestroy(() => {
    leaving = true;
    scene?.destroy();
    scene = undefined;
  });

  // Ändert das Tempo und merkt es sich für die nächsten Kämpfe.
  function changeSpeed(speed: SceneSpeed): void {
    gameState.setBattleSpeed(speed);
    scene?.setSpeed(speed);
  }

  // Springt ans Ende der Szene.
  function skip(): void {
    scene?.skipToEnd();
    finished = true;
    playEndSound();
  }
</script>

<section class="battle-screen">
  {#if dayBattle}
    <h2>{dayBattle.title}</h2>
  {/if}

  <div class="card scene" bind:this={host}></div>

  {#if finished}
    {#if dayBattle}
      {#if dayBattle.battle.won}
        <p class="result won">{TEXTS.battle.won}</p>
      {:else}
        <p class="result">{fillText(TEXTS.battle.lost, { percent: dayBattle.battle.bossHealthPercent })}</p>
      {/if}
      {#if battleHint}
        <p class="hint card">{TEXTS.battle.hints[battleHint]}</p>
      {/if}
    {/if}
    <button class="next" onclick={() => gameState.finishBattle()}>{TEXTS.battle.next}</button>
  {:else}
    <div class="controls">
      {#each SCENE_SPEEDS as speed (speed)}
        <button class="speed" class:selected={gameState.battleSpeed === speed} onclick={() => changeSpeed(speed)}>
          {fillText(TEXTS.battle.speed, { speed })}
        </button>
      {/each}
      <button class="skip" onclick={skip}>{TEXTS.battle.skip}</button>
    </div>
  {/if}
</section>

<style>
  .battle-screen {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    margin: 0;
    font-size: 18px;
    color: var(--wood);
  }

  .scene {
    padding: 0;
    overflow: hidden;
    min-height: 120px;
  }

  .controls {
    display: flex;
    gap: 8px;
  }

  button {
    min-height: 44px;
    border: 2px solid var(--wood);
    border-radius: var(--radius);
    background: var(--card);
    color: var(--text);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .speed {
    flex: 1;
  }

  .speed.selected {
    border-color: var(--green);
    background: var(--green);
    color: var(--card);
  }

  .skip {
    flex: 2;
  }

  .next {
    width: 100%;
    border-color: var(--green);
    background: var(--green);
    color: var(--card);
  }

  .result {
    margin: 0;
    font-weight: 700;
    text-align: center;
  }

  .result.won {
    color: var(--green);
  }

  .hint {
    margin: 0;
    border-left: 4px solid var(--sun);
    font-weight: 400;
    color: var(--text);
  }
</style>
