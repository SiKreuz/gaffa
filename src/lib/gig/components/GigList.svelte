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
  import { allowed } from "#lib/user/access.svelte.js";

  import { monthGroups } from "../gig";
  import type { GigSummary } from "../gig.types";
  import GigRow from "./GigRow.svelte";

  let { gigs, label }: { gigs: GigSummary[]; label: string } = $props();

  const content = useIntlayer("GigList");
  const format = useFormat();

  const columns = $derived(
    allowed("edit")
      ? (["fit", "fit", "fill", "fit", "fit", "fit", "fit", "fit"] as const)
      : (["fit", "fit", "fill", "fit", "fit", "fit", "fit"] as const),
  );
</script>

<ColumnList columns={[...columns]} {label}>
  {#snippet header()}
    <ColumnListHeader class="px-3 py-2">
      <span>{$content.date}</span><span></span><span>{$content.gig}</span>
      <span>{$content.status}</span><span>{$content.getin}</span>
      <span class="text-right">{$content.distance}</span>
      <span class="text-right">{$content.net}</span>
      {#if allowed("edit")}<span class="text-right">{$content.tasks}</span>{/if}
    </ColumnListHeader>
  {/snippet}
  {#each monthGroups(gigs) as { month, runs } (month)}
    <ColumnListRow as="li">
      <h3
        class="col-span-full px-3 pt-5 pb-2 text-xs font-semibold tracking-wider text-muted uppercase"
      >
        {format.month(`${month}-01`)}
      </h3>
      {#each runs as run (run.key)}
        {#if run.tour}
          <a
            href={resolve("/tours/[id]", { id: run.tour.id })}
            class="col-span-full flex min-w-0 items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-sm"
          >
            <Route class="size-4 shrink-0 text-muted" aria-hidden="true" />
            <MetaLine class="min-w-0">
              <MetaItem class="font-semibold">{run.tour.name}</MetaItem>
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
            <ColumnListRow as="li"><GigRow {gig} /></ColumnListRow>
          {/each}
        </ColumnListRow>
      {/each}
    </ColumnListRow>
  {/each}
</ColumnList>
