<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";

  import SaveFailed from "./SaveFailed.svelte";

  let {
    title,
    cancelHref,
    oncancel,
    children,
  }: {
    title?: string;
    cancelHref: string;
    oncancel: () => void;
    children: Snippet;
  } = $props();

  const content = useIntlayer("CreateForm");
  let creating = $state(false);
  let failure = $state<SaveFailure | null>(null);
</script>

<Card padding="lg">
  <form
    method="POST"
    action="?/create"
    class="flex flex-col gap-4"
    {@attach enhance(
      () => {
        creating = true;
        return async ({ update }) => {
          await update();
          creating = false;
        };
      },
      { onfailure: (next) => (failure = next) },
    )}
  >
    {#if title}
      <h2 class="font-semibold">{title}</h2>
    {/if}
    {@render children()}
    <div class="flex flex-wrap items-center justify-end gap-2">
      <SaveFailed {failure} />
      <Button href={cancelHref} onclick={oncancel}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={creating}>{$content.create}</Button>
    </div>
  </form>
</Card>
