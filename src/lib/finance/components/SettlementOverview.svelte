<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { ChevronLeft, ChevronRight, Download } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { gigPlace } from "../finance";
  import { settlementGroups, settlementOverview } from "../settlements";
  import type { SettlementGroup, SettlementLine, SettlementRow } from "../settlements";
  import { amountTone } from "../tone";
  import { yearOverview } from "../year";
  import type { YearBooks } from "../year.types";

  let {
    books,
    previous,
    next,
    today,
    openPayouts,
  }: {
    books: YearBooks;
    previous: number | null;
    next: number | null;
    today: string;
    openPayouts: { amount: number; people: number };
  } = $props();

  const content = useIntlayer("SettlementOverview");
  const format = useFormat();

  const settledShown = 3;

  const overview = $derived(settlementOverview(books, today));
  const totals = $derived(yearOverview(books));
  const year = $derived(String(books.year));
  const empty = $derived(
    settlementGroups.every((group) => overview.groups[group].length === 0) &&
      overview.band.entryCount === 0,
  );

  let allSettled = $state(false);

  const shownGroups = $derived(
    settlementGroups.filter((group) => overview.groups[group].length > 0),
  );

  const yearHref = (target: number) => `${resolve("/finances")}?view=settlements&year=${target}`;

  function rowsOf(group: SettlementGroup): SettlementRow[] {
    const rows = overview.groups[group];
    return group === "settled" && !allSettled ? rows.slice(0, settledShown) : rows;
  }

  function hrefOf(row: SettlementRow): string {
    return row.kind === "tour"
      ? `${resolve("/tours/[id]", { id: row.tour.id })}#settlement`
      : `${resolve("/gigs/[id]", { id: row.gig.id })}#settlement`;
  }

  function days(row: SettlementRow): string {
    return row.date === row.lastDay || row.lastDay === ""
      ? format.dayMonthOf(row.date)
      : format.dayRange(row.date, row.lastDay);
  }

  function counts(row: SettlementRow): string {
    const parts = [String($content.entries({ count: row.entryCount }))];
    if (row.openCount > 0) {
      parts.push(String($content.open({ count: String(row.openCount) })));
    }
    if (row.payout.total > 0) {
      const { paid, total } = row.payout;
      parts.push(String($content.paidOut({ paid: String(paid), total: String(total) })));
    }
    return parts.join(" · ");
  }
</script>

{#snippet amounts(
  figures: Pick<SettlementLine, "planned" | "actual" | "difference">,
  toned = false,
)}
  <td class="py-2 pl-2 text-right sm:pl-3">{format.signedAmount(figures.planned)}</td>
  <td class={["py-2 pl-2 text-right sm:pl-3", toned && amountTone(figures.actual)]}>
    {format.signedAmount(figures.actual)}
  </td>
  <td class="hidden py-2 pl-3 text-right text-muted sm:table-cell">
    {format.signedAmount(figures.difference)}
  </td>
{/snippet}

{#snippet row(item: SettlementRow, group: SettlementGroup)}
  <tr class="border-t border-border align-top">
    <th scope="row" class="py-2 pr-3 text-left font-normal wrap-anywhere">
      <span class="flex flex-col gap-0.5">
        <span class="font-medium">
          <Link variant="quiet" href={hrefOf(item)}>
            {item.kind === "tour" ? item.tour.name : gigPlace(item.gig)}
          </Link>
        </span>
        <span class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>{days(item)}</span>
          {#if item.kind === "tour"}
            <span>{$content.tourGigs({ count: item.gigs.length })}</span>
          {/if}
          {#if item.entryCount === 0}
            {#if group === "toSettle"}
              <span class="font-medium text-warning">{$content.noEntries}</span>
            {/if}
          {:else}
            <span>{counts(item)}</span>
          {/if}
          {#if item.kind === "gig" && item.gig.status !== "confirmed"}
            <Badge size="sm">{$content.status[item.gig.status]}</Badge>
          {/if}
        </span>
      </span>
    </th>
    {@render amounts(item, true)}
  </tr>
  {#if item.kind === "tour"}
    {#each item.gigs as line (line.gig.id)}
      <tr class="text-xs text-muted">
        <th scope="row" class="py-1 pr-3 pl-4 text-left font-normal wrap-anywhere">
          <span class="flex flex-wrap gap-x-2">
            <span>{gigPlace(line.gig)}</span>
            <span>{format.dayMonthOf(line.gig.date)}</span>
          </span>
        </th>
        {@render amounts(line)}
      </tr>
    {/each}
    {#if item.own}
      <tr class="text-xs text-muted">
        <th scope="row" class="py-1 pr-3 pl-4 text-left font-normal wrap-anywhere"
          >{$content.tourOwn}</th
        >
        {@render amounts({ planned: null, actual: item.own.actual, difference: null })}
      </tr>
    {/if}
  {/if}
{/snippet}

<section aria-labelledby="settlements" class="flex flex-col gap-5">
  <div class="flex flex-wrap items-center gap-3">
    <h2 id="settlements" class="text-lg font-semibold">{$content.title({ year })}</h2>
    <div role="group" aria-label={$content.years} class="flex items-center gap-1">
      {#if previous === null}
        <IconButton label={$content.previous} disabled><ChevronLeft /></IconButton>
      {:else}
        <IconButton label={$content.previous} href={yearHref(previous)} data-sveltekit-noscroll>
          <ChevronLeft />
        </IconButton>
      {/if}
      <span class="tabular-nums">{year}</span>
      {#if next === null}
        <IconButton label={$content.next} disabled><ChevronRight /></IconButton>
      {:else}
        <IconButton label={$content.next} href={yearHref(next)} data-sveltekit-noscroll>
          <ChevronRight />
        </IconButton>
      {/if}
    </div>
    <Button size="sm" href={resolve("/finances/[year].csv", { year })} download class="ml-auto">
      <Download />{$content.download}
    </Button>
  </div>

  <div role="group" aria-label={$content.figures} class="grid gap-3 sm:grid-cols-3">
    <Card padding="md" class="flex flex-col gap-1">
      <p class="text-xs text-muted">{$content.toSettleCount}</p>
      <p class="text-xl font-semibold tabular-nums">{overview.groups.toSettle.length}</p>
    </Card>
    <Card padding="md" class="flex flex-col gap-1">
      <p class="text-xs text-muted">{$content.result({ year })}</p>
      <p class={["text-xl font-semibold tabular-nums", amountTone(totals.totals.result)]}>
        {format.signedAmount(totals.totals.result)}
      </p>
      {#if totals.estimated !== 0}
        <p class="text-xs text-muted">
          {$content.estimatedPart({ amount: format.amount(totals.estimated) })}
        </p>
      {/if}
    </Card>
    {#snippet payoutFigures()}
      <span class="text-xs text-muted">{$content.openPayouts}</span>
      <span class="text-xl font-semibold tabular-nums">{format.amount(openPayouts.amount)}</span>
      {#if openPayouts.people > 0}
        <span class="text-xs">{$content.toPeople({ count: openPayouts.people })}</span>
      {/if}
    {/snippet}
    <Card padding="md">
      {#if allowed("finance")}
        <Link
          variant="quiet"
          href="{resolve('/finances')}?view=todo&kind=invoices"
          class="flex flex-col gap-1"
        >
          {@render payoutFigures()}
        </Link>
      {:else}
        <p class="flex flex-col gap-1">{@render payoutFigures()}</p>
      {/if}
    </Card>
  </div>

  {#if empty}
    <p class="text-sm text-muted">{$content.empty({ year })}</p>
  {:else}
    {#each shownGroups as group (group)}
      {@const rows = rowsOf(group)}
      <Card as="section" padding="md" aria-labelledby="group-{group}" class="flex flex-col gap-2">
        <div class="flex flex-wrap items-baseline gap-x-2">
          <h3 id="group-{group}" class="font-semibold">{$content.groups[group]}</h3>
          <span class="text-xs text-muted">{$content.hints[group]}</span>
        </div>
        <div class="overflow-x-auto">
          <table aria-labelledby="group-{group}" class="w-full text-sm tabular-nums">
            <thead class="text-xs text-muted">
              <tr>
                <th scope="col" class="py-1.5 pr-3 text-left font-medium">{$content.gigOrTour}</th>
                <th scope="col" class="py-1.5 pl-2 text-right font-medium sm:pl-3">
                  {$content.planned}
                </th>
                <th scope="col" class="py-1.5 pl-2 text-right font-medium sm:pl-3">
                  {$content.actual}
                </th>
                <th scope="col" class="hidden py-1.5 pl-3 text-right font-medium sm:table-cell">
                  {$content.difference}
                </th>
              </tr>
            </thead>
            <tbody>
              {#each rows as item (item.kind === "tour" ? item.tour.id : item.gig.id)}
                {@render row(item, group)}
              {/each}
            </tbody>
          </table>
        </div>
        {#if group === "settled" && overview.groups.settled.length > settledShown}
          <Button
            variant="subtle"
            size="sm"
            class="self-start"
            aria-expanded={allSettled}
            onclick={() => (allSettled = !allSettled)}
          >
            {allSettled
              ? $content.showFewer
              : $content.showAll({ count: String(overview.groups.settled.length) })}
          </Button>
        {/if}
      </Card>
    {/each}

    {#if overview.band.entryCount > 0}
      <Card padding="md" class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span class="text-sm font-medium">{$content.band}</span>
        <span class="text-xs text-muted">
          {$content.entries({ count: overview.band.entryCount })}
        </span>
        <span class={["ml-auto text-sm tabular-nums", amountTone(overview.band.actual)]}>
          {format.signedAmount(overview.band.actual)}
        </span>
      </Card>
    {/if}
  {/if}
</section>
