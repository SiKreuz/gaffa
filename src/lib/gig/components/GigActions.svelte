<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import type { PopoverTrigger } from "@gaffa/ui/popover.js";
  import Popover from "@gaffa/ui/Popover.svelte";
  import { CircleX, Ellipsis, Eye, Pencil, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigBasics } from "../gig.types";
  import { canCancel } from "../status";
  import CloseGigButton from "./CloseGigButton.svelte";

  let {
    id,
    basics,
    today,
    editing,
    onedit,
  }: { id: GigId; basics: GigBasics; today: string; editing: boolean; onedit: () => void } =
    $props();

  const content = useIntlayer("GigActions");
  const daysheet = $derived(resolve("/gigs/[id]/daysheet", { id }));
  const cancellable = $derived(allowed("edit") && canCancel(basics, today));

  let cancelling = $state(false);

  function cancelFromMenu(event: MouseEvent & { currentTarget: HTMLElement }) {
    const menu = event.currentTarget.closest("[popover]");
    if (menu instanceof HTMLElement) {
      menu.hidePopover();
    }
    cancelling = true;
  }
</script>

<div class="ml-auto flex shrink-0 items-center justify-end gap-2">
  {#if !allowed("edit")}
    <Badge tone="neutral"><Eye /> {$content.readOnly}</Badge>
  {/if}
  <Button href={daysheet} variant="subtle" size="md" class="max-sm:hidden">
    <Printer />
    {$content.daysheet}
  </Button>
  {#if !editing && allowed("edit")}
    <Button variant="subtle" size="md" class="max-sm:hidden" onclick={onedit}>
      <Pencil />
      {$content.editGig}
    </Button>
    <IconButton label={$content.editGig} class="sm:hidden" onclick={onedit}>
      <Pencil />
    </IconButton>
  {/if}
  {#if cancellable}
    <CloseGigButton kind="cancel" bind:open={cancelling} class="max-sm:hidden" />
  {/if}
  <Popover label={$content.more.value}>
    {#snippet trigger(attributes: PopoverTrigger)}
      <IconButton {...attributes} label={$content.more} class="sm:hidden">
        <Ellipsis />
      </IconButton>
    {/snippet}
    <Button href={daysheet} variant="subtle" size="md" class="justify-start">
      <Printer />
      {$content.daysheet}
    </Button>
    {#if cancellable}
      <Button variant="danger" size="md" class="justify-start" onclick={cancelFromMenu}>
        <CircleX />
        {$content.cancelGig}
      </Button>
    {/if}
  </Popover>
</div>
