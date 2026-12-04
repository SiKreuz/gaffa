<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { gigStatuses } from "#lib/enums.js";

  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";

  let {
    query,
    shown,
    tabs,
    otherStatuses,
  }: {
    query: GigListQuery;
    shown: number;
    tabs: { upcoming: number; past: number };
    otherStatuses: number;
  } = $props();

  const content = useIntlayer("SearchHints");

  const searching = $derived(query.q.trim() !== "");
  const otherTab = $derived(query.past ? tabs.upcoming : tabs.past);
</script>

{#if searching && shown === 0 && otherTab > 0}
  <MetaLine class="px-3 text-sm text-muted">
    <MetaItem>
      {query.past
        ? $content.upcomingMatches({ count: otherTab })
        : $content.pastMatches({ count: otherTab })}
    </MetaItem>
    <MetaItem>
      <Link
        href="{resolve('/')}{gigListSearch({ ...query, past: !query.past })}"
        variant="accent"
        data-sveltekit-reset="false"
      >
        {query.past ? $content.showUpcoming : $content.showPast}
      </Link>
    </MetaItem>
  </MetaLine>
{/if}
{#if searching && otherStatuses > 0}
  <MetaLine class="px-3 text-sm text-muted">
    <MetaItem>{$content.otherStatusMatches({ count: otherStatuses })}</MetaItem>
    <MetaItem>
      <Link
        href="{resolve('/')}{gigListSearch({ ...query, statuses: [...gigStatuses] })}"
        variant="accent"
        data-sveltekit-reset="false"
      >
        {$content.searchAllStatuses}
      </Link>
    </MetaItem>
  </MetaLine>
{/if}
