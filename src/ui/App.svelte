<!-- App: der oberste Bildschirm. Zeigt immer die Kopfleiste und darunter den aktuellen Bildschirm
     (Gruppe aufstellen oder Tagesabschluss). Welcher Bildschirm dran ist, steht in gameState.screen. -->
<script lang="ts">
  import TopBar from './components/TopBar.svelte';
  import { gameState } from './gameState.svelte';
  import DayEndScreen from './screens/DayEndScreen.svelte';
  import GroupScreen from './screens/GroupScreen.svelte';
</script>

<main>
  <TopBar />
  {#if gameState.screen === 'dayEnd'}
    <DayEndScreen />
  {:else}
    <GroupScreen />
  {/if}
</main>

<style>
  main {
    max-width: 480px;
    margin: 0 auto;
    padding: 16px;
  }
</style>
