<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import { Eye, Pencil, Printer } from "@lucide/svelte";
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
</script>

<div class="order-first flex w-full items-center justify-end gap-2 sm:order-none sm:w-auto">
  {#if !allowed("edit")}
    <Badge tone="neutral"><Eye /> {$content.readOnly}</Badge>
  {/if}
  <Button
    href={resolve("/gigs/[id]/daysheet", { id })}
    variant="subtle"
    size="md"
    aria-label={$content.daysheet}
  >
    <Printer />
    <span class="hidden sm:inline">{$content.daysheet}</span>
  </Button>
  {#if !editing && allowed("edit")}
    <Button variant="subtle" size="md" aria-label={$content.editGig} onclick={onedit}>
      <Pencil />
      <span class="hidden sm:inline">{$content.editGig}</span>
    </Button>
  {/if}
  {#if allowed("edit") && canCancel(basics, today)}
    <CloseGigButton kind="cancel" />
  {/if}
</div>
