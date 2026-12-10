<!-- GroupScreen: der Bildschirm zum Aufstellen der Gruppe.
     Man tippt 5 Helden an (1 Tank, 1 Heiler, 3 Schaden) und stellt sie für die Moosgrotte auf.
     Die Auswahl ist eigener Zustand des Bildschirms; der Spielzustand wird nur über gameState geändert. -->
<script lang="ts">
  import { DUNGEONS } from '../../data/dungeons';
  import { GROUP_ROLES } from '../../data/heroes';
  import { TEXTS } from '../../data/texts';
  import ChatPanel from '../components/ChatPanel.svelte';
  import HeroCard from '../components/HeroCard.svelte';
  import { gameState } from '../gameState.svelte';
  import { fillText } from '../views';

  // Der einzige Dungeon, für den eine Gruppe aufgestellt werden kann.
  // Der Guard hält TypeScript zufrieden: ohne Dungeon gäbe es diesen Bildschirm nicht.
  function firstDungeon() {
    const first = DUNGEONS[0];
    if (first === undefined) {
      throw new Error('Kein Dungeon vorhanden.');
    }
    return first;
  }
  const dungeon = firstDungeon();

  // Die Gruppengröße kommt aus den Daten (1 Tank, 1 Heiler, 3 Schaden).
  const groupSize = GROUP_ROLES.tank + GROUP_ROLES.healer + GROUP_ROLES.damage;

  // Auswahl des Bildschirms: beim Öffnen die Helden der aufgestellten Gruppe, sonst leer.
  let selectedIds = $state<string[]>(gameState.group?.heroIds ?? []);

  // Die Auswahl als Gruppe, wie sie an checkGroup und setGroup geht.
  const assignment = $derived({ heroIds: selectedIds, dungeonId: dungeon.id });

  // Erst ab voller Gruppengröße prüfen; darunter steht der allgemeine Hinweis.
  const problem = $derived(selectedIds.length >= groupSize ? gameState.checkGroup(assignment) : undefined);

  // Zwei Listen enthalten dieselben Helden (Reihenfolge egal)?
  function sameHeroes(a: string[], b: string[]): boolean {
    if (a.length !== b.length) {
      return false;
    }
    const set = new Set(a);
    return b.every((id) => set.has(id));
  }

  // Ist die Auswahl schon genau die aufgestellte Gruppe?
  const alreadySet = $derived(
    gameState.group !== undefined && sameHeroes(gameState.group.heroIds, selectedIds),
  );

  // „Gruppe aufstellen“ ist nur aktiv, wenn die Auswahl gültig und noch nicht aufgestellt ist.
  const canConfirm = $derived(problem === undefined && selectedIds.length === groupSize && !alreadySet);

  // Nimmt einen Helden in die Auswahl auf oder wieder heraus.
  function toggle(heroId: string): void {
    if (selectedIds.includes(heroId)) {
      selectedIds = selectedIds.filter((id) => id !== heroId);
    } else {
      selectedIds = [...selectedIds, heroId];
    }
  }

  // Stellt die Auswahl als Gruppe auf.
  function confirm(): void {
    if (!canConfirm) {
      return;
    }
    gameState.setGroup({ heroIds: [...selectedIds], dungeonId: dungeon.id });
  }

  // Löst die Gruppe auf und leert die Auswahl.
  function clear(): void {
    gameState.setGroup(undefined);
    selectedIds = [];
  }
</script>

<section class="group-screen">
  <ChatPanel />
  <h2>{fillText(TEXTS.group.title, { dungeon: dungeon.name })}</h2>
  <p class="selected">{fillText(TEXTS.group.selected, { count: selectedIds.length })}</p>

  {#if selectedIds.length < groupSize}
    <p class="hint">{TEXTS.group.hint}</p>
  {:else if problem !== undefined}
    <p class="problem">{TEXTS.group.problems[problem]}</p>
  {/if}

  <button class="confirm" disabled={!canConfirm} onclick={confirm}>{TEXTS.group.confirm}</button>

  {#if gameState.group === undefined}
    <p class="status">{TEXTS.group.none}</p>
  {:else}
    <p class="status">{TEXTS.group.active}</p>
    <button class="clear" onclick={clear}>{TEXTS.group.clear}</button>
  {/if}

  <div class="list">
    {#each gameState.heroes as hero (hero.id)}
      <HeroCard {hero} selected={selectedIds.includes(hero.id)} onclick={() => toggle(hero.id)} />
    {/each}
  </div>

  <p class="training">{TEXTS.group.training}</p>
</section>

<style>
  h2 {
    margin: 0 0 4px;
    color: var(--wood);
  }

  .selected {
    margin: 0 0 8px;
    font-weight: 700;
  }

  .hint,
  .status,
  .training {
    margin: 0 0 12px;
    color: var(--text-soft);
  }

  .problem {
    margin: 0 0 12px;
    color: var(--wood);
    font-weight: 700;
  }

  .training {
    margin: 12px 0 0;
    font-size: 13px;
  }

  button {
    font: inherit;
    font-weight: 700;
    width: 100%;
    border: none;
    border-radius: var(--radius);
    padding: 12px;
    cursor: pointer;
  }

  .confirm {
    background: var(--green);
    color: var(--card);
    margin-bottom: 12px;
  }

  .confirm:disabled {
    background: var(--rarity-white);
    color: var(--text-soft);
    cursor: not-allowed;
  }

  .clear {
    background: var(--wood);
    color: var(--card);
    margin-bottom: 12px;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
</style>
