<script lang="ts">
  import { resolve } from "$app/paths";
  import Link from "@gaffa/ui/Link.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { gigStatuses } from "#lib/enums.js";
  import { focusLost } from "#lib/focus.js";

  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";

  let {
    query,
    shown,
    tabs,
    otherStatuses,
    onfocuslost,
  }: {
    query: GigListQuery;
    shown: number;
    tabs: { upcoming: number; past: number };
    otherStatuses: number;
    onfocuslost: () => void;
  } = $props();

  const content = useIntlayer("SearchHints");

  const searching = $derived(query.q.trim() !== "");
  const otherTab = $derived(query.past ? tabs.upcoming : tabs.past);
  const offersOtherTab = $derived(searching && shown === 0 && otherTab > 0);
  const offersAllStatuses = $derived(searching && otherStatuses > 0);
  const offers = $derived([offersOtherTab, offersAllStatuses]);

  let hintHadFocus = false;

  $effect.pre(() => {
    hintHadFocus =
      offers.includes(false) && document.activeElement?.matches("[data-search-hint]") === true;
  });

  $effect(() => {
    if (offers.includes(false) && hintHadFocus && focusLost()) {
      onfocuslost();
    }
  });
</script>

{#if offersOtherTab}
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
        data-search-hint
      >
        {query.past ? $content.showUpcoming : $content.showPast}
      </Link>
    </MetaItem>
  </MetaLine>
{/if}
{#if offersAllStatuses}
  <MetaLine class="px-3 text-sm text-muted">
    <MetaItem>{$content.otherStatusMatches({ count: otherStatuses })}</MetaItem>
    <MetaItem>
      <Link
        href="{resolve('/')}{gigListSearch({ ...query, statuses: [...gigStatuses] })}"
        variant="accent"
        data-sveltekit-reset="false"
        data-search-hint
      >
        {$content.searchAllStatuses}
      </Link>
    </MetaItem>
  </MetaLine>
{/if}
