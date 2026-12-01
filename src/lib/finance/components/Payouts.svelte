<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Avatar from "@gaffa/ui/Avatar.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Check, Undo2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import { initials } from "#lib/user/initials.js";

  import { gigPlace } from "../finance";
  import type { PayoutItem, Payouts } from "../finance.types";
  import { balances, itemAmount, payoutTotals } from "../payouts";
  import FinanceViews from "./FinanceViews.svelte";

  let {
    payouts,
    allPaid = false,
    errors = {},
  }: { payouts: Payouts; allPaid?: boolean; errors?: Record<string, string> } = $props();

  const content = useIntlayer("Payouts");
  const format = useFormat();

  const people = $derived(balances(payouts.open));
  const totals = $derived(payoutTotals(people));
  const keepsBooks = $derived(allowed("finance"));

  function labelOf(item: PayoutItem): string {
    if (item.kind === "share") {
      return $content.share.value;
    }
    return item.note || $content.categories[item.category].value;
  }

  const described = (item: PayoutItem) => `${labelOf(item)}, ${item.person.name}`;

  const posted = (items: readonly PayoutItem[]) =>
    JSON.stringify(items.map(({ kind, id }) => ({ kind, id })));

  function summary(): string {
    const toPay = $content.openToPay({ amount: format.amount(totals.toPay) }).value;
    return totals.toCollect === 0
      ? toPay
      : `${toPay} · ${$content.toCollect({ amount: format.amount(totals.toCollect) }).value}`;
  }
</script>

{#snippet scope(item: PayoutItem)}
  {#if item.scope.kind === "gig"}
    <Link
      variant="quiet"
      muted
      href={`${resolve("/gigs/[id]", { id: item.scope.gig.id })}#settlement`}
    >
      {gigPlace(item.scope.gig)}
    </Link>
  {:else if item.scope.kind === "tour"}
    <Link
      variant="quiet"
      muted
      href={`${resolve("/tours/[id]", { id: item.scope.tour.id })}#settlement`}
    >
      {item.scope.tour.name}
    </Link>
  {:else}
    <span>{$content.band}</span>
  {/if}
{/snippet}

{#snippet itemText(item: PayoutItem)}
  <span class="flex min-w-0 flex-1 flex-col gap-0.5">
    <span class="font-medium">{labelOf(item)}</span>
    <MetaLine class="text-xs text-muted">
      <MetaItem>{@render scope(item)}</MetaItem>
      {#if item.kind === "entry"}
        <MetaItem>{item.direction === "income" ? $content.cashHeld : $content.paidByThem}</MetaItem>
      {/if}
    </MetaLine>
  </span>
{/snippet}

{#snippet tick(item: PayoutItem, action: "markPaid" | "markUnpaid")}
  <form method="POST" action="?/{action}" use:enhance>
    <input type="hidden" name="items" value={posted([item])} />
    {#if action === "markPaid"}
      <Button type="submit" aria-label={$content.markPaid({ item: described(item) })}>
        <Check />{$content.paid}
      </Button>
    {:else}
      <Button type="submit" variant="subtle" aria-label={$content.undo({ item: described(item) })}>
        <Undo2 />{$content.undoLabel}
      </Button>
    {/if}
  </form>
{/snippet}

<Page>
  <PageTitle>{$content.title}</PageTitle>
  <FinanceViews view="payouts" />
  {#if errors._}
    <Message tone="danger">{errors._}</Message>
  {/if}

  {#if people.length === 0}
    <p class="text-sm text-muted">{$content.empty}</p>
  {:else}
    <p class="font-semibold tabular-nums">{summary()}</p>
    {#each people as balance (balance.person.id)}
      {@const headingId = `payout-${balance.person.id}`}
      <Card as="section" padding="md" aria-labelledby={headingId} class="flex flex-col gap-2">
        <div class="flex items-start gap-3">
          <Avatar src={null} initials={initials(balance.person.name)} />
          <div class="flex min-w-0 flex-1 flex-col">
            <h2 id={headingId} class="font-semibold">{balance.person.name}</h2>
            <p class={["flex flex-wrap items-baseline gap-x-2", balance.net < 0 && "text-danger"]}>
              <span class="text-xl font-semibold tabular-nums">{format.amount(balance.net)}</span>
              <span class={["text-sm", balance.net >= 0 && "text-muted"]}>
                {#if balance.net > 0}
                  {$content.toPay}
                {:else if balance.net < 0}
                  {$content.owesBand}
                {:else}
                  {$content.even}
                {/if}
              </span>
            </p>
          </div>
        </div>
        <ul
          aria-label={$content.items({ name: balance.person.name })}
          class="flex flex-col divide-y divide-border"
        >
          {#each balance.items as item (item.id)}
            {@const amount = itemAmount(item)}
            <li class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
              {@render itemText(item)}
              <span class={["tabular-nums", amount < 0 && "text-danger"]}>
                {format.amount(amount)}
              </span>
              {#if keepsBooks}
                {@render tick(item, "markPaid")}
              {/if}
            </li>
          {/each}
        </ul>
        {#if keepsBooks && balance.items.length > 1}
          <form method="POST" action="?/markPaid" use:enhance class="self-end">
            <input type="hidden" name="items" value={posted(balance.items)} />
            <Button type="submit" variant="primary" size="sm">
              {balance.net < 0 ? $content.collected : $content.allPaid}
            </Button>
          </form>
        {/if}
      </Card>
    {/each}
  {/if}

  {#if payouts.paid.length > 0}
    <section aria-labelledby="recently-paid" class="flex flex-col gap-2">
      <div class="flex flex-col gap-0.5">
        <h2 id="recently-paid" class="text-xs font-semibold tracking-wider text-muted uppercase">
          {$content.recentlyPaid}
        </h2>
        <p class="text-xs text-muted">
          {allPaid ? $content.allPaidHint : $content.recentlyPaidHint}
        </p>
      </div>
      <Card as="ul" padding="none" divided>
        {#each payouts.paid as item (item.id)}
          {@const date = item.paidAt === null ? "" : format.dayMonthYear(item.paidAt)}
          <li class="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="truncate">
                <span class="font-medium">{item.person.name}</span>
                <span aria-hidden="true" class="text-muted">·</span>
                <span class="text-muted">{labelOf(item)}</span>
              </span>
              <span class="text-xs text-muted">
                {item.paidBy === null
                  ? $content.paidOn({ date })
                  : $content.paidStamp({ date, name: item.paidBy })}
              </span>
            </span>
            <span class="tabular-nums">{format.amount(itemAmount(item))}</span>
            {#if keepsBooks}
              {@render tick(item, "markUnpaid")}
            {/if}
          </li>
        {/each}
      </Card>
    </section>
  {/if}
  {#if allPaid}
    <Link variant="accent" href={resolve("/finances/payouts")} class="self-start">
      {$content.showRecent}
    </Link>
  {:else}
    <Link variant="accent" href={`${resolve("/finances/payouts")}?paid=all`} class="self-start">
      {$content.showOlder}
    </Link>
  {/if}

  <p class="text-xs text-muted">{$content.bankHint}</p>
</Page>
