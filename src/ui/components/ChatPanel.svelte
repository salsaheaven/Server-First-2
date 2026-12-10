<!-- ChatPanel: zeigt den Gilden-Chat der ersten Tage (KONZEPT.md, Abschnitt 10).
     OmaGerdas Hinweise fallen durch einen weichen Hintergrund auf. Gibt es an einem Tag
     keine Nachrichten, wird gar nichts angezeigt (auch keine leere Karte). -->
<script lang="ts">
  import { TEXTS } from '../../data/texts';
  import { getChatMessages } from '../../systems/GuildChat';
  import { gameState } from '../gameState.svelte';

  // Die Nachrichten des aktuellen Tages, fertig für die Anzeige.
  const messages = $derived(getChatMessages(gameState.day));
</script>

{#if messages.length > 0}
  <div class="card chat">
    <p class="title">{TEXTS.chat.title}</p>
    <div class="messages">
      {#each messages as message, index (index)}
        <p class="message" class:omagerda={message.speakerId === 'omagerda'}>
          <span class="head">
            <span class="icon" aria-hidden="true">{TEXTS.classIcons[message.classId]}</span>
            <strong class="name">{message.speakerName}</strong>
          </span>
          <span class="text">{message.text}</span>
        </p>
      {/each}
    </div>
  </div>
{/if}

<style>
  .title {
    margin: 0 0 8px;
    font-size: 13px;
    color: var(--text-soft);
  }

  .messages {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .message {
    margin: 0;
    padding: 4px 8px;
    border-radius: 10px;
  }

  .message.omagerda {
    background: var(--bg);
  }

  .head {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 2px;
  }

  .name {
    color: var(--wood);
  }

  .text {
    display: block;
    color: var(--text);
  }
</style>
