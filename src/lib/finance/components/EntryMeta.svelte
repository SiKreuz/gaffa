<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { Lock, Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { payerOf, shownState } from "../entryAccess";
  import type { LedgerEntry } from "../finance.types";

  let {
    entry,
    mine = false,
    locked = false,
  }: { entry: LedgerEntry; mine?: boolean; locked?: boolean } = $props();

  const content = useIntlayer("EntryMeta");

  const payer = $derived(payerOf(entry));
  const state = $derived(shownState(entry));
</script>

<span class="flex flex-wrap items-center gap-2">
  <span class="text-xs text-muted">
    {#if payer.kind === "band"}
      {$content.bandAccount}
    {:else if payer.kind === "cashWith"}
      {$content.cashWith({ name: payer.name })}
    {:else if mine}
      {$content.paidByMe}
    {:else}
      {$content.paidBy({ name: payer.name })}
    {/if}
  </span>
  {#if state}
    <Badge size="sm" tone={state === "open" ? "warning" : "success"}>
      {$content.states[state]}
    </Badge>
  {/if}
  {#if locked}
    <Badge size="sm" tone="neutral"><Lock />{$content.locked}</Badge>
  {/if}
  {#if entry.receipt}
    <IconButton
      href={resolve("/finances/receipts/[id]", { id: entry.id })}
      target="_blank"
      rel="noopener"
      label={$content.openReceipt({ name: entry.receipt.name })}
    >
      <Paperclip />
    </IconButton>
  {/if}
</span>
