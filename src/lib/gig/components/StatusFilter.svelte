<script lang="ts">
  import { resolve } from "$app/paths";
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusDot from "#lib/components/StatusDot.svelte";
  import { gigStatuses } from "#lib/enums.js";
  import type { GigStatus } from "#lib/enums.js";

  import { allStatuses, gigListSearch, toggleStatus } from "../listQuery";
  import type { GigListQuery } from "../listQuery";

  let { query, counts }: { query: GigListQuery; counts: Record<GigStatus, number> } = $props();

  const content = useIntlayer("StatusFilter");

  const filters: GigStatus[] = ["confirmed", "pending", "requested", "cancelled", "declined"];
  const total = $derived(gigStatuses.reduce((sum, status) => sum + counts[status], 0));

  function toggledQuery(status: GigStatus | "all") {
    return gigListSearch({ ...query, statuses: toggleStatus(query.statuses, status) });
  }
</script>

{#snippet chip(status: GigStatus | "all", label: string, count: number, selected: boolean)}
  <a
    href="{resolve('/')}{toggledQuery(status)}"
    data-sveltekit-noscroll
    data-sveltekit-keepfocus
    aria-current={selected ? "true" : undefined}
    class={[
      "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
      selected
        ? "border-text bg-accent-soft text-text ring-1 ring-text"
        : "border-border bg-surface text-text hover:bg-surface-2",
    ]}
  >
    {#if status !== "all"}
      <StatusDot {status} />
    {/if}
    {label}
    <span class="font-normal text-muted">{count}</span>
  </a>
{/snippet}

<nav aria-label={$content.status}>
  <ScrollRow wrap="sm" trackClass="-mx-4 px-4 sm:mx-0 sm:px-0">
    {@render chip("all", $content.all.value, total, allStatuses(query.statuses))}
    <span class="h-5 w-px shrink-0 self-center bg-border" aria-hidden="true"></span>
    {#each filters as status (status)}
      {@render chip(
        status,
        $content.gigStatus[status].value,
        counts[status],
        query.statuses.includes(status),
      )}
    {/each}
  </ScrollRow>
</nav>
