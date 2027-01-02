<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import { ArrowRightLeft, Plus } from "@lucide/svelte";
  import { tick } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { LodgingId } from "#lib/ids.js";

  import type { SleepChoice } from "../accommodation";

  let { lodgingId, spot, choice }: { lodgingId: LodgingId; spot: string; choice: SleepChoice } =
    $props();

  const content = useIntlayer("SleepHere");
  let pending = $state(false);
  let root: HTMLDivElement;

  async function keepFocus() {
    await tick();
    if (!root.contains(document.activeElement)) {
      root.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    }
  }

  const submit: SubmitFunction = () => {
    pending = true;
    return async ({ update }) => {
      await update();
      pending = false;
      await keepFocus();
    };
  };
</script>

<div bind:this={root} class="flex flex-1 @lg:flex-none">
  {#if choice === "mine"}
    <form method="POST" action="?/leaveLodging" {@attach enhance(submit)} class="flex flex-1">
      <Button type="submit" size="sm" loading={pending} class="flex-1">
        {$content.leave}<span class="sr-only">: {spot}</span>
      </Button>
    </form>
  {:else if choice !== "full"}
    <form method="POST" action="?/sleepHere" {@attach enhance(submit)} class="flex flex-1">
      <input type="hidden" name="lodgingId" value={lodgingId} />
      <Button type="submit" variant="primary" size="sm" loading={pending} class="flex-1">
        {#if choice === "switch"}<ArrowRightLeft />{$content.switch}{:else}<Plus
          />{$content.join}{/if}<span class="sr-only">: {spot}</span>
      </Button>
    </form>
  {/if}
  <span role="status" class="sr-only">
    {#if choice === "mine"}{$content.mine}{/if}
  </span>
</div>
