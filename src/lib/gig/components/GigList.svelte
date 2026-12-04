<script lang="ts">
  import { resolve } from "$app/paths";
  import ColumnList from "@gaffa/ui/ColumnList.svelte";
  import ColumnListHeader from "@gaffa/ui/ColumnListHeader.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import { monthGroups, yearGroups } from "../gig";
  import type { MonthGroup } from "../gig";
  import type { GigSummary } from "../gig.types";
  import GigRow from "./GigRow.svelte";
  import Highlighted from "./Highlighted.svelte";

  let {
    gigs,
    label,
    byYear = false,
    needle = "",
  }: { gigs: GigSummary[]; label: string; byYear?: boolean; needle?: string } = $props();

  const content = useIntlayer("GigList");
  const format = useFormat();
</script>

{#snippet months(groups: MonthGroup<GigSummary>[], inYear: boolean)}
  {#each groups as { month, runs } (month)}
    <ColumnListRow as="li">
      <svelte:element
        this={inYear ? "h4" : "h3"}
        class="col-span-full px-3 pt-5 pb-2 text-xs font-semibold tracking-wider text-muted uppercase"
      >
        {inYear ? format.monthName(`${month}-01`) : format.month(`${month}-01`)}
      </svelte:element>
      {#each runs as run (run.key)}
        <ColumnListRow>
          {#if run.tour}
            <a
              href={resolve("/tours/[id]", { id: run.tour.id })}
              class="sticky top-(--column-list-top,0px) z-[5] col-span-full flex min-w-0 items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-sm shadow-sm lg:top-[calc(var(--column-list-top,0px)+2rem)]"
            >
              <Route class="size-4 shrink-0 text-muted" aria-hidden="true" />
              <MetaLine class="min-w-0">
                <MetaItem class="font-semibold">
                  <Highlighted text={run.tour.name} {needle} />
                </MetaItem>
                <MetaItem class="text-muted">{$content.stops({ count: run.gigs.length })}</MetaItem>
                {#if run.km !== null}
                  <MetaItem class="text-muted">
                    {$content.totalKm({ km: format.number(Math.round(run.km)) })}
                  </MetaItem>
                {/if}
              </MetaLine>
            </a>
          {/if}
          <ColumnListRow
            as="ul"
            class={["divide-y divide-border", run.tour && "border-l-2 border-border"]}
          >
            {#each run.gigs as gig (gig.id)}
              <ColumnListRow as="li"><GigRow {gig} {needle} /></ColumnListRow>
            {/each}
          </ColumnListRow>
        </ColumnListRow>
      {/each}
    </ColumnListRow>
  {/each}
{/snippet}

<ColumnList columns={["fit", "fill", "fit", "fit", "fit", "fit"]} {label}>
  {#snippet header()}
    <ColumnListHeader class="h-8 items-center px-3">
      <span>{$content.date}</span><span>{$content.gig}</span>
      <span>{$content.status}</span><span>{$content.getin}</span>
      <span class="text-right">{$content.distance}</span>
      <span class="text-right">{$content.net}</span>
    </ColumnListHeader>
  {/snippet}
  {#if byYear}
    {#each yearGroups(gigs) as { year, count, months: groups } (year)}
      <ColumnListRow as="li">
        <h3
          id="year-{year}"
          class="col-span-full scroll-mt-[calc(var(--column-list-top,0px)+2rem)] px-3 pt-8"
        >
          <MetaLine class="items-baseline">
            <MetaItem class="text-xl font-bold">{year}</MetaItem>
            <MetaItem class="text-sm text-muted">{$content.gigCount({ count })}</MetaItem>
          </MetaLine>
        </h3>
        <ColumnListRow as="ul">
          {@render months(groups, true)}
        </ColumnListRow>
      </ColumnListRow>
    {/each}
  {:else}
    {@render months(monthGroups(gigs), false)}
  {/if}
</ColumnList>
