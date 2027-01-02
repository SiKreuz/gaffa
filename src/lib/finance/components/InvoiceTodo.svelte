<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import Truncate from "@gaffa/ui/Truncate.svelte";
  import { Paperclip } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { checkKinds, doneOnceTicked, stampOf } from "../checks";
  import type { CheckKind } from "../checks";
  import { invoiceAmount, mayWithdraw, scopeCounts, scopeName } from "../invoice";
  import type { Invoice } from "../invoice.types";
  import TodoCheck from "./TodoCheck.svelte";
  import TodoColumns from "./TodoColumns.svelte";
  import { keepFocus } from "./todoFocus";

  let {
    invoice,
    hidesDone = true,
    onresult,
  }: { invoice: Invoice; hidesDone?: boolean; onresult?: (message: string) => void } = $props();

  const content = useIntlayer("InvoiceTodo");
  const format = useFormat();

  const headingId = $derived(`todo-invoice-${invoice.id}`);
  const title = $derived($content.title({ name: invoice.person.name }).value);
  const counts = $derived(scopeCounts(invoice.shares));
  const uploaded = $derived(format.dayMonth(invoice.createdAt));
  const covered = $derived(
    invoice.shares
      .map((share) => `${scopeName(share.scope)} ${format.amount(share.amount)}`)
      .join(", "),
  );

  const withdrawn: SubmitFunction = ({ formElement }) => {
    const restoreFocus = keepFocus(formElement.closest("[data-todo-group]") ?? formElement, null);
    return async ({ result, update }) => {
      onresult?.(
        result.type === "success" ? $content.announce.withdrawn({ invoice: title }).value : "",
      );
      await update({ reset: false, navigate: false });
      restoreFocus();
    };
  };
  const checkName = (check: CheckKind) => $content.checks[check].value;

  function labelOf(check: CheckKind): string {
    return check === "settled"
      ? $content.tickSettled({
          check: checkName(check),
          label: $content.paidOut.value,
          invoice: title,
        }).value
      : $content.tick({ check: checkName(check), invoice: title }).value;
  }

  function announcer(check: CheckKind) {
    return (on: boolean) => {
      if (on && doneOnceTicked(invoice, check, checkKinds)) {
        return (hidesDone ? $content.announce.doneAndGone : $content.announce.done)({
          invoice: title,
        }).value;
      }
      const said = on ? $content.announce.ticked : $content.announce.cleared;
      return said({ check: checkName(check), invoice: title }).value;
    };
  }
</script>

<Card as="section" padding="none" aria-labelledby={headingId} data-todo-group>
  <header class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
    <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <h2 id={headingId} class="font-semibold">{title}</h2>
      <MetaLine class="text-sm text-muted">
        {#if counts.gigs > 0}
          <MetaItem>{$content.fromGigs({ count: counts.gigs })}</MetaItem>
        {/if}
        {#if counts.tours > 0}
          <MetaItem>{$content.fromTours({ count: counts.tours })}</MetaItem>
        {/if}
      </MetaLine>
    </div>
    {#if mayWithdraw(invoice)}
      <form method="POST" action="?/withdrawInvoice" {@attach enhance(withdrawn)}>
        <input type="hidden" name="id" value={invoice.id} />
        <input type="hidden" name="from" value="todo" />
        <ConfirmButton
          size="xs"
          message={$content.withdrawQuestion({ invoice: title }).value}
          label={$content.withdrawOf({ invoice: title }).value}
        >
          {$content.withdraw}
        </ConfirmButton>
      </form>
    {/if}
  </header>
  <div class="relative overflow-x-auto border-t border-border">
    <table
      class="w-full min-w-[66rem] table-fixed text-sm"
      aria-label={$content.shares({ name: invoice.person.name }).value}
    >
      <TodoColumns />
      <thead class="text-xs font-semibold tracking-wider text-muted uppercase">
        <tr>
          <th scope="col" class="px-3 py-2 text-left whitespace-nowrap">{$content.columns.date}</th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">{$content.columns.who}</th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">{$content.columns.what}</th>
          <th scope="col" class="px-2 py-2 text-right whitespace-nowrap">
            {$content.columns.amount}
          </th>
          <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">{$content.columns.file}</th>
          {#each checkKinds as check (check)}
            <th scope="col" class="px-2 py-2 text-left whitespace-nowrap">
              {$content.checks[check]}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        <tr class="border-t border-border">
          <td class="px-3 py-1.5 whitespace-nowrap text-muted tabular-nums">{uploaded}</td>
          <td class="px-2 py-1.5"><Truncate>{invoice.person.name}</Truncate></td>
          <th scope="row" class="px-2 py-1.5 text-left font-normal">
            <span class="flex items-baseline gap-2">
              <Truncate>{covered}</Truncate>
              <span class="whitespace-nowrap text-muted">
                {$content.shareCount({ count: invoice.shares.length })}
              </span>
            </span>
          </th>
          <td class="px-2 py-1.5 text-right font-semibold whitespace-nowrap tabular-nums">
            {format.amount(invoiceAmount(invoice))}
          </td>
          <td class="px-2 py-1.5">
            <IconButton
              href={resolve("/finances/invoices/[id]", { id: invoice.id })}
              target="_blank"
              rel="noopener"
              label={$content.openFile({ name: invoice.file.name })}
            >
              <Paperclip />
            </IconButton>
          </td>
          {#each checkKinds as check (check)}
            <td class="px-2 py-1.5 whitespace-nowrap">
              <TodoCheck
                item={{ kind: "invoice", id: invoice.id }}
                {check}
                checked={stampOf(invoice, check) !== null}
                caption={check === "settled" ? $content.paidOut.value : null}
                label={labelOf(check)}
                announced={announcer(check)}
                {onresult}
              />
            </td>
          {/each}
        </tr>
      </tbody>
    </table>
  </div>
</Card>
