<script lang="ts">
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { SaveFailure } from "#lib/enhance.js";

  let { failure, class: className }: { failure: SaveFailure | null; class?: string } = $props();

  const content = useIntlayer("SaveFailed");
</script>

{#if failure}
  <Message tone="danger" class={className}>{failure.reason ?? $content.notSaved}</Message>
{/if}
