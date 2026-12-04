<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigStatus } from "#lib/enums.js";

  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";
  import StatusFilter from "./StatusFilter.svelte";

  let {
    query,
    counts,
    tabs,
    years,
    height = $bindable(0),
  }: {
    query: GigListQuery;
    counts: Record<GigStatus, number>;
    tabs: { upcoming: number; past: number };
    years: string[];
    height?: number;
  } = $props();

  const content = useIntlayer("GigListToolbar");
</script>

{#snippet tab(past: boolean, label: string, count: number)}
  <SegmentedItem
    href="{resolve('/')}{gigListSearch({ ...query, past })}"
    active={query.past === past}
    data-sveltekit-noscroll
    data-sveltekit-keepfocus
    class="gap-2"
  >
    {label}
    <span class="font-normal text-muted">{count}</span>
  </SegmentedItem>
{/snippet}

<div
  data-toolbar
  bind:offsetHeight={height}
  class="sticky top-0 z-20 -mx-4 flex flex-col gap-3 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
>
  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
    <SegmentedControl as="nav" label={$content.timeframe} class="w-full sm:w-max">
      {@render tab(false, $content.upcoming.value, tabs.upcoming)}
      {@render tab(true, $content.past.value, tabs.past)}
    </SegmentedControl>
    {#if query.past && years.length > 1}
      <nav
        aria-label={$content.jumpTo}
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted"
      >
        <span aria-hidden="true">{$content.jumpTo}</span>
        {#each years as year (year)}
          <Link href="#year-{year}" variant="accent">{year}</Link>
        {/each}
      </nav>
    {/if}
  </div>
  <StatusFilter {query} {counts} />
</div>
