<script lang="ts">
  import { enhance } from "$app/forms";
  import type { SubmitFunction } from "$app/forms";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import { ArrowRightLeft, Check, Plus } from "@lucide/svelte";
  import { tick } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { SleepChoice } from "../accommodation";

  let { lodgingId, spot, choice }: { lodgingId: string; spot: string; choice: SleepChoice } =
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

<div bind:this={root} class="flex flex-wrap items-center justify-end gap-1">
  {#if choice === "mine"}
    <Badge tone="accent" variant="solid" size="md" aria-hidden="true">
      <Check />{$content.mine}
    </Badge>
    <form method="POST" action="?/leaveLodging" use:enhance={submit}>
      <Button type="submit" variant="subtle" size="sm" loading={pending}>
        {$content.leave}<span class="sr-only">: {spot}</span>
      </Button>
    </form>
  {:else if choice === "full"}
    <Button size="sm" disabled>{$content.full}<span class="sr-only">: {spot}</span></Button>
  {:else}
    <form method="POST" action="?/sleepHere" use:enhance={submit}>
      <input type="hidden" name="lodgingId" value={lodgingId} />
      <Button type="submit" size="sm" loading={pending}>
        {#if choice === "switch"}<ArrowRightLeft />{$content.switch}{:else}<Plus
          />{$content.join}{/if}<span class="sr-only">: {spot}</span>
      </Button>
    </form>
  {/if}
  <span role="status" class="sr-only"
    >{#if choice === "mine"}{$content.mine}{/if}</span
  >
</div>
