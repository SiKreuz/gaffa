<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import type { LedgerEntry } from "../finance.types";
  import { myExpenseSummary } from "../myExpenses";

  let { entries, userId }: { entries: LedgerEntry[]; userId: UserId } = $props();

  const content = useIntlayer("MyExpensesSummary");
  const format = useFormat();

  const summary = $derived(myExpenseSummary(entries, userId));
</script>

<div class="flex flex-col gap-3">
  <div class="grid grid-cols-2 gap-3">
    <Card padding="md" class="flex flex-col gap-1">
      <p class="text-xs text-muted">{$content.owedBack}</p>
      <p class="text-2xl font-semibold tabular-nums">{format.amount(summary.owedBack)}</p>
    </Card>
    {#if summary.handIn > 0}
      <Card padding="md" class="flex flex-col gap-1">
        <p class="text-xs text-muted">{$content.handIn}</p>
        <p class="text-2xl font-semibold tabular-nums">{format.amount(summary.handIn)}</p>
      </Card>
    {/if}
  </div>
  {#if summary.missingReceipts > 0}
    <Message tone="warning" live={false}>
      {$content.missing({ count: summary.missingReceipts })}
    </Message>
  {/if}
</div>
