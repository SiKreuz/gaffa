<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";

  import { scopeName, shareSummary } from "../invoice";
  import type { Invoice, ShareLine } from "../invoice.types";
  import InvoiceUpload from "./InvoiceUpload.svelte";
  import MyInvoices from "./MyInvoices.svelte";

  let {
    shares,
    invoices,
    open = null,
    userId,
    form = null,
  }: {
    shares: ShareLine[];
    invoices: Invoice[];
    open?: ShareLine[] | null;
    userId: UserId;
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("MyShares");
  const format = useFormat();

  const summary = $derived(shareSummary(shares));
  const paidWithoutInvoice = $derived(
    shares.filter((share) => share.paidAt !== null && share.invoiceId === null),
  );
  const withdrawError = $derived(sectionErrors(form, "invoices")._ ?? null);

  let notice = $state<string | null>(null);
</script>

<div class="flex flex-col gap-6" onsubmitcapture={() => (notice = null)}>
  <p role="status" class="sr-only">{notice ?? ""}</p>
  {#if notice}
    <Message tone="success" live={false}>{notice}</Message>
  {/if}
  <Card padding="md" class="flex flex-col gap-1">
    <p class="text-xs text-muted">{$content.notInvoiced}</p>
    <p class="text-2xl font-semibold tabular-nums">{format.amount(summary.open)}</p>
    <MetaLine class="text-xs text-muted">
      {#if summary.openCount > 0}
        <MetaItem>{$content.fromSettled({ count: summary.openCount })}</MetaItem>
      {/if}
      {#if summary.waiting > 0}
        <MetaItem>{$content.waiting({ amount: format.amount(summary.waiting) })}</MetaItem>
      {/if}
    </MetaLine>
  </Card>

  <InvoiceUpload
    shares={open ?? shares}
    {userId}
    picker={open !== null}
    errors={sectionErrors(form, "invoice")}
    onuploaded={() => (notice = $content.uploaded.value)}
  />

  <MyInvoices
    {invoices}
    error={withdrawError}
    onwithdrawn={() => (notice = $content.withdrawn.value)}
  />

  {#if paidWithoutInvoice.length > 0}
    <section aria-labelledby="paid-shares" class="flex flex-col gap-2">
      <h2 id="paid-shares" class="text-xs font-semibold tracking-wider text-muted uppercase">
        {$content.paid}
      </h2>
      <Card as="ul" padding="none" divided>
        {#each paidWithoutInvoice as share (share.id)}
          <li class="flex items-baseline justify-between gap-3 px-4 py-2 text-sm">
            <span class="min-w-0">
              {scopeName(share.scope)}
              {#if share.paidAt}
                <span class="text-muted">
                  {$content.paidOn({ date: format.dayMonth(share.paidAt) })}
                </span>
              {/if}
            </span>
            <span class="whitespace-nowrap tabular-nums">{format.amount(share.amount)}</span>
          </li>
        {/each}
      </Card>
    </section>
  {/if}
</div>
