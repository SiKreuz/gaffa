<script lang="ts">
  import { resolve } from "$app/paths";
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusDot from "#lib/components/StatusDot.svelte";
  import type { GigStatus } from "#lib/enums.js";

  import { listedCount } from "../gig";
  import { gigListSearch } from "../listQuery";
  import type { GigListQuery } from "../listQuery";

  let { query, counts }: { query: GigListQuery; counts: Record<GigStatus, number> } = $props();

  const content = useIntlayer("StatusFilter");

  const filters: GigStatus[] = ["requested", "pending", "confirmed", "cancelled", "declined"];
  const total = $derived(listedCount(counts));

  function filterQuery(status: GigStatus | null) {
    return gigListSearch({ ...query, status });
  }
</script>

{#snippet chip(status: GigStatus | null, label: string, count: number)}
  <a
    href="{resolve('/')}{filterQuery(status)}"
    data-sveltekit-noscroll
    data-sveltekit-keepfocus
    aria-current={query.status === status ? "page" : undefined}
    class={[
      "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
      query.status === status
        ? "border-text bg-surface text-text ring-1 ring-text"
        : "border-border bg-surface text-text hover:bg-surface-2",
    ]}
  >
    {#if status}
      <StatusDot {status} />
    {/if}
    {label}
    <span class="font-normal text-muted">{count}</span>
  </a>
{/snippet}

<nav aria-label={$content.status}>
  <ScrollRow wrap="sm" trackClass="-mx-4 px-4 sm:mx-0 sm:px-0">
    {@render chip(null, $content.all, total)}
    {#each filters as status (status)}
      {@render chip(status, $content.gigStatus[status], counts[status])}
    {/each}
  </ScrollRow>
</nav>
