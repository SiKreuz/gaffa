<script lang="ts">
  import { highlightParts } from "../listView";

  let { text, needle }: { text: string; needle: string } = $props();
</script>

{#each highlightParts(text, needle) as part, index (index)}
  {#if part.hit}<mark class="rounded-sm bg-warning-soft text-text">
      {part.text}
    </mark>{:else}{part.text}{/if}
{/each}
