<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { ChevronLeft, ChevronRight, Download } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import { gigPlace } from "../finance";
  import { amountTone } from "../tone";
  import { yearOverview } from "../year";
  import type { YearBooks } from "../year.types";

  let {
    books,
    previous,
    next,
  }: { books: YearBooks; previous: number | null; next: number | null } = $props();

  const content = useIntlayer("YearOverview");
  const format = useFormat();
  const overview = $derived(yearOverview(books));
  const year = $derived(String(books.year));
  const empty = $derived(overview.rows.length === 0 && overview.band.entries.length === 0);

  const yearHref = (target: number) => `${resolve("/finances")}?view=year&year=${target}`;

  function span(dates: readonly string[]): string {
    const [first] = dates;
    const last = dates.at(-1);
    if (first === undefined || last === undefined) {
      return "";
    }
    return first === last ? format.dayMonthOf(first) : format.dayRange(first, last);
  }

  const shown = (amount: number) => (amount === 0 ? "" : format.amount(amount));
</script>

{#snippet figure(label: string, amount: number, signed = false)}
  <div>
    <dt class="text-xs text-muted">{label}</dt>
    <dd class={["text-xl font-semibold tabular-nums", signed && amountTone(amount)]}>
      {signed ? format.signedAmount(amount) : format.amount(amount)}
    </dd>
    {#if signed && overview.estimated !== 0}
      <dd class="text-xs text-muted">
        {$content.estimatedPart({ amount: format.amount(overview.estimated) })}
      </dd>
    {/if}
  </div>
{/snippet}

<section aria-labelledby="year-overview" class="flex flex-col gap-5">
  <div class="flex flex-wrap items-center gap-3">
    <h2 id="year-overview" class="text-lg font-semibold">{$content.title({ year })}</h2>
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

  <div role="group" aria-label={$content.figures}>
    <dl class="grid grid-cols-3 gap-4">
      {@render figure($content.income.value, overview.totals.income)}
      {@render figure($content.costs.value, overview.totals.costs)}
      {@render figure($content.result.value, overview.totals.result, true)}
    </dl>
  </div>

  {#if empty}
    <p class="text-sm text-muted">{$content.empty({ year })}</p>
  {:else}
    <div class="overflow-x-auto">
      <table class="w-full text-sm tabular-nums">
        <caption class="sr-only">{$content.caption}</caption>
        <thead class="text-xs text-muted">
          <tr>
            <th scope="col" class="py-1.5 pr-3 text-left font-medium">{$content.row}</th>
            <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.income}</th>
            <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.costs}</th>
            <th scope="col" class="py-1.5 pl-3 text-right font-medium">{$content.result}</th>
          </tr>
        </thead>
        <tbody>
          {#each overview.rows as row (row.kind === "tour" ? row.tour.id : row.gig.id)}
            <tr class={["border-t border-border", row.estimate === "full" && "text-muted"]}>
              <th scope="row" class="py-1.5 pr-3 text-left font-normal">
                <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {#if row.kind === "tour"}
                    <Link variant="quiet" href={resolve("/tours/[id]", { id: row.tour.id })}>
                      {row.tour.name}
                    </Link>
                    <span class="text-xs text-muted">
                      {[
                        $content.tourGigs({ count: row.gigs.length }),
                        span(row.gigs.map((gig) => gig.date)),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  {:else}
                    <Link variant="quiet" href={resolve("/gigs/[id]", { id: row.gig.id })}>
                      {gigPlace(row.gig)}
                    </Link>
                    <span class="text-xs text-muted">{format.dayMonthOf(row.gig.date)}</span>
                  {/if}
                  {#if row.estimate === "full"}
                    <Badge size="sm">{$content.estimated}</Badge>
                  {:else if row.estimate === "partly"}
                    <Badge size="sm">{$content.partly}</Badge>
                  {/if}
                </span>
              </th>
              <td class="py-1.5 pl-3 text-right">{format.amount(row.income)}</td>
              <td class="py-1.5 pl-3 text-right">{format.amount(row.costs)}</td>
              <td
                class={[
                  "py-1.5 pl-3 text-right",
                  row.estimate !== "full" && amountTone(row.result),
                ]}
              >
                {format.signedAmount(row.result)}
              </td>
            </tr>
          {/each}
        </tbody>
        {#if overview.band.entries.length > 0}
          <tbody>
            <tr class="border-t border-border">
              <th
                scope="rowgroup"
                colspan="4"
                class="pt-4 pb-1.5 text-left text-xs font-medium text-muted"
              >
                {$content.band}
              </th>
            </tr>
            {#each overview.band.entries as entry (entry.id)}
              <tr class="border-t border-border">
                <th scope="row" class="py-1.5 pr-3 text-left font-normal">
                  {entry.note || $content.categories[entry.category]}
                  <span class="text-xs text-muted">· {format.dayMonthOf(entry.date)}</span>
                </th>
                <td class="py-1.5 pl-3 text-right">
                  {entry.direction === "income" ? format.amount(entry.amount) : ""}
                </td>
                <td class="py-1.5 pl-3 text-right">
                  {entry.direction === "expense" ? format.amount(entry.amount) : ""}
                </td>
                <td class="py-1.5 pl-3 text-right"></td>
              </tr>
            {/each}
            <tr class="border-t border-border font-medium">
              <th scope="row" class="py-1.5 pr-3 text-left">{$content.bandTotal}</th>
              <td class="py-1.5 pl-3 text-right">{shown(overview.band.income)}</td>
              <td class="py-1.5 pl-3 text-right">{shown(overview.band.costs)}</td>
              <td class={["py-1.5 pl-3 text-right", amountTone(overview.band.result)]}>
                {format.signedAmount(overview.band.result)}
              </td>
            </tr>
          </tbody>
        {/if}
        <tfoot>
          <tr class="border-t-2 border-border font-semibold">
            <th scope="row" class="py-1.5 pr-3 text-left">{$content.total({ year })}</th>
            <td class="py-1.5 pl-3 text-right">{format.amount(overview.totals.income)}</td>
            <td class="py-1.5 pl-3 text-right">{format.amount(overview.totals.costs)}</td>
            <td class={["py-1.5 pl-3 text-right", amountTone(overview.totals.result)]}>
              {format.signedAmount(overview.totals.result)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
    <p class="text-xs text-muted">{$content.hint}</p>
  {/if}
</section>
