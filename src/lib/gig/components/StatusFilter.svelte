<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { useIntlayer } from "svelte-intlayer";

  import StatusDot from "#lib/components/StatusDot.svelte";
  import { gigStatuses, keys } from "#lib/labels.js";
  import type { GigStatus } from "#lib/labels.js";

  let { filter, counts }: { filter: GigStatus | null; counts: Record<GigStatus, number> } =
    $props();

  const content = useIntlayer("StatusFilter");

  const total = $derived(Object.values(counts).reduce((sum, count) => sum + count, 0));

  function filterQuery(status: GigStatus | null) {
    const params = [...page.url.searchParams].filter(([key]) => key !== "status");
    if (status) params.push(["status", status]);
    return params.length > 0 ? `?${new URLSearchParams(params)}` : "";
  }
</script>

{#snippet chip(status: GigStatus | null, label: string, count: number)}
  <a
    href="{resolve('/')}{filterQuery(status)}"
    aria-current={filter === status ? "page" : undefined}
    class={[
      "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
      filter === status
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

<nav
  aria-label={$content.status}
  class="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
>
  {@render chip(null, $content.all, total)}
  {#each keys(gigStatuses) as status (status)}
    {@render chip(status, $content.gigStatus[status], counts[status])}
  {/each}
</nav>
