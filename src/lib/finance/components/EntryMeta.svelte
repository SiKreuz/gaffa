<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { entryState, payerOf } from "../entryAccess";
  import type { LedgerEntry } from "../finance.types";

  let { entry, mine = false }: { entry: LedgerEntry; mine?: boolean } = $props();

  const content = useIntlayer("EntryMeta");

  const payer = $derived(payerOf(entry));
  const state = $derived(entryState(entry));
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
    <Badge size="sm" tone={state === "open" ? "warning" : "success"}>{$content.states[state]}</Badge
    >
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
