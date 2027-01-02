<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { invoiceAmount, mayWithdraw, scopeName } from "../invoice";
  import type { Invoice } from "../invoice.types";

  let {
    invoices,
    error = null,
    onwithdrawn,
  }: { invoices: Invoice[]; error?: string | null; onwithdrawn?: () => void } = $props();

  const content = useIntlayer("MyInvoices");
  const format = useFormat();

  let heading = $state<HTMLHeadingElement>();

  const withdraw: SubmitFunction =
    () =>
    async ({ result, update }) => {
      await update({ reset: false });
      if (result.type === "success") {
        onwithdrawn?.();
      }
      heading?.focus();
    };
</script>

<section aria-labelledby="my-invoices" class="flex flex-col gap-2">
  <h2
    id="my-invoices"
    tabindex="-1"
    bind:this={heading}
    class="text-xs font-semibold tracking-wider text-muted uppercase"
  >
    {$content.title}
  </h2>
  {#if error}
    <Message tone="danger">{error}</Message>
  {/if}
  {#if invoices.length === 0}
    <p class="text-sm text-muted">{$content.none}</p>
  {:else}
    <Card as="ul" padding="none" divided>
      {#each invoices as invoice (invoice.id)}
        {const title = $derived(
          $content.invoiceOf({ date: format.dayMonth(invoice.createdAt) }).value,
        )}
        <li class="flex flex-col gap-1.5 px-4 py-3">
          <div class="flex items-baseline justify-between gap-3">
            <span class="font-medium">{title}</span>
            <span class="font-semibold whitespace-nowrap tabular-nums">
              {format.amount(invoiceAmount(invoice))}
            </span>
          </div>
          <MetaLine class="text-sm text-muted">
            {#each invoice.shares as share (share.id)}
              <MetaItem>{scopeName(share.scope)}</MetaItem>
            {/each}
          </MetaLine>
          <div class="flex flex-wrap items-center gap-2">
            {#if invoice.settledAt}
              <Badge tone="success">
                {$content.paidOn({ date: format.dayMonth(invoice.settledAt) })}
              </Badge>
            {:else}
              <Badge tone="warning">{$content.waiting}</Badge>
            {/if}
            <IconButton
              href={resolve("/finances/invoices/[id]", { id: invoice.id })}
              target="_blank"
              rel="noopener"
              label={$content.openFile({ name: invoice.file.name })}
            >
              <Paperclip />
            </IconButton>
            {#if mayWithdraw(invoice)}
              <form
                method="POST"
                action="?view=shares&/withdrawInvoice"
                {@attach enhance(withdraw)}
                class="ml-auto"
              >
                <input type="hidden" name="id" value={invoice.id} />
                <ConfirmButton
                  message={$content.withdrawQuestion.value}
                  label={$content.withdrawOf({ invoice: title }).value}
                >
                  {$content.withdraw}
                </ConfirmButton>
              </form>
            {/if}
          </div>
        </li>
      {/each}
    </Card>
  {/if}
</section>
