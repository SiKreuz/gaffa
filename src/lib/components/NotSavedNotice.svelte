<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";
  import { on } from "svelte/events";

  import { NotSavedEvent } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";

  import SaveFailed from "./SaveFailed.svelte";

  const content = useIntlayer("NotSavedNotice");
  let failure = $state<SaveFailure | null>(null);

  function clear() {
    failure = null;
  }

  $effect(() =>
    on(document, NotSavedEvent.type, (event) => {
      if (event instanceof NotSavedEvent) {
        ({ failure } = event);
      }
    }),
  );
  afterNavigate(clear);
</script>

<svelte:document onsubmit={clear} />

{#if failure}
  <div
    class="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex w-fit max-w-md items-center gap-2 rounded-xl border border-border bg-surface py-2 pr-2 pl-4 shadow-lg lg:bottom-6 print:hidden"
  >
    <SaveFailed {failure} class="min-w-0" />
    <IconButton label={$content.close} onclick={clear}><X /></IconButton>
  </div>
{/if}
