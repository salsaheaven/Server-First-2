<!-- App: der oberste Bildschirm. Zeigt immer die Kopfleiste und darunter den aktuellen Bildschirm
     (Gruppe aufstellen bzw. am Wochenende Raid, Kampf-Szene, Raid-Beute oder Tagesabschluss). Welcher Bildschirm dran ist, steht in gameState.screen.
     Darüber liegt bei Bedarf der Helden-Steckbrief (gameState.sheetHeroId). -->
<script lang="ts">
  import HeroSheet from './components/HeroSheet.svelte';
  import TopBar from './components/TopBar.svelte';
  import { gameState } from './gameState.svelte';
  import BattleScreen from './screens/BattleScreen.svelte';
  import DayEndScreen from './screens/DayEndScreen.svelte';
  import GroupScreen from './screens/GroupScreen.svelte';
  import RaidLootScreen from './screens/RaidLootScreen.svelte';
  import RaidScreen from './screens/RaidScreen.svelte';
  import SeasonEndScreen from './screens/SeasonEndScreen.svelte';

  // Der gerade offene Steckbrief (undefined: keiner offen).
  const openSheet = $derived(gameState.sheetHeroId === undefined ? undefined : gameState.heroSheets[gameState.sheetHeroId]);
</script>

<main>
  <TopBar />
  {#if gameState.screen === 'battle'}
    <BattleScreen />
  {:else if gameState.screen === 'dayEnd'}
    <DayEndScreen />
  {:else if gameState.screen === 'raidLoot'}
    <RaidLootScreen />
  {:else if gameState.seasonOver && gameState.screen === 'group'}
    <SeasonEndScreen />
  {:else if gameState.raidDay}
    <RaidScreen />
  {:else}
    <GroupScreen />
  {/if}
  {#if openSheet}
    <HeroSheet sheet={openSheet} onclose={() => gameState.closeHeroSheet()} />
  {/if}
</main>

<style>
  main {
    max-width: 480px;
    margin: 0 auto;
    padding: 16px;
  }
</style>
