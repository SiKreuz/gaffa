<script lang="ts">
  import { resolve } from "$app/paths";
  import { ChevronRight } from "@lucide/svelte";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { formatMoney, formatNumber } from "#lib/format.js";

  import type { GigSummary } from "../gig.types";

  let { gig }: { gig: GigSummary } = $props();

  const cancelled = $derived(gig.status === "cancelled");
  const venue = $derived(
    gig.venue ? [gig.venue.name, gig.venue.city].filter(Boolean).join(", ") : "",
  );
  const phoneLine = $derived(
    gig.tour ? [gig.tour.name, gig.venue?.city].filter(Boolean).join(" · ") : venue,
  );
  const km = $derived(gig.tripKm === null ? "–" : `${formatNumber(Math.round(gig.tripKm))} km`);
  const weekday = $derived(
    new Date(`${gig.date}T00:00:00Z`).toLocaleDateString("de-DE", {
      weekday: "short",
      timeZone: "UTC",
    }),
  );
</script>

<div
  class={[
    "group relative grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:grid-cols-[4.5rem_minmax(0,1fr)_8rem_5rem_6rem_6rem] sm:px-3",
    cancelled && "text-muted",
  ]}
>
  <div class="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-2">
    <span class="text-xl font-bold tabular-nums">{gig.date.slice(8, 10)}</span>
    <span class="text-xs text-muted">{weekday.replace(".", "")}</span>
  </div>

  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: gig.id })}
      class="truncate font-semibold after:absolute after:inset-0"
    >
      {#if cancelled}<del>{gig.title}</del>{:else}{gig.title}{/if}
    </a>
    <span class="hidden truncate text-sm text-muted sm:block">{venue}</span>
    <span class="truncate text-sm text-muted sm:hidden">{phoneLine}</span>
    <span class="flex items-center gap-1 text-sm text-muted sm:hidden">
      <StatusChip status={gig.status} />
      {#if gig.getIn}
        <span>· Get-in {gig.getIn}</span>
      {:else if gig.tripKm !== null}
        <span>· {km}</span>
      {/if}
    </span>
  </div>

  <ChevronRight class="size-4 text-muted sm:hidden" aria-hidden="true" />

  <div class="hidden sm:block"><StatusChip status={gig.status} /></div>
  <div class="hidden text-sm tabular-nums sm:block">
    <span class="sr-only">Get-in</span>{gig.getIn || "–"}
  </div>
  <div class="hidden text-right text-sm text-muted tabular-nums sm:block">
    <span class="sr-only">Strecke</span>{km}
  </div>
  <div class="hidden text-right text-sm font-semibold tabular-nums sm:block">
    <span class="sr-only">Netto</span><span>{gig.net === null ? "–" : formatMoney(gig.net)}</span>
  </div>
</div>
