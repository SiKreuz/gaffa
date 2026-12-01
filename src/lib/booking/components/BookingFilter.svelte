<script lang="ts">
  import { resolve } from "$app/paths";
  import ScrollRow from "@gaffa/ui/ScrollRow.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusDot from "#lib/components/StatusDot.svelte";

  import { bookingSearch } from "../options";
  import type { BookingFilter, BookingQuery } from "../options";

  let { query, counts }: { query: BookingQuery; counts: Record<BookingFilter, number> } = $props();

  const content = useIntlayer("BookingFilter");
</script>

{#snippet chip(filter: BookingFilter)}
  <a
    href="{resolve('/booking')}{bookingSearch({ ...query, filter })}"
    data-sveltekit-noscroll
    data-sveltekit-keepfocus
    aria-current={query.filter === filter ? "page" : undefined}
    class={[
      "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
      query.filter === filter
        ? "border-text bg-surface text-text ring-1 ring-text"
        : "border-border bg-surface text-text hover:bg-surface-2",
    ]}
  >
    {#if filter === "requested" || filter === "pending"}
      <StatusDot status={filter} />
      {$content.status[filter]}
    {:else if filter === "due"}
      <span class="hidden sm:inline">{$content.due}</span>
      <span class="sm:hidden">{$content.dueShort}</span>
    {:else}
      {$content.all}
    {/if}
    <span class="font-normal text-muted">{counts[filter]}</span>
  </a>
{/snippet}

<nav aria-label={$content.label} class="min-w-0">
  <ScrollRow wrap="sm" trackClass="-mx-4 px-4 sm:mx-0 sm:px-0">
    {@render chip("all")}
    {@render chip("requested")}
    {@render chip("pending")}
    {@render chip("due")}
  </ScrollRow>
</nav>
