<script lang="ts">
  import { resolve } from "$app/paths";
  import { BedDouble, Car, Clock } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { spotLabel } from "#lib/hospitality/accommodation.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { CrewGigSummary } from "../crewGig.types";
  import { displayStatus, isClosed } from "../status";

  let { gig, today }: { gig: CrewGigSummary; today: string } = $props();

  const content = useIntlayer("CrewGigRow");
  const format = useFormat();

  const droppedOut = $derived(gig.answer === "no" && gig.date >= today && !isClosed(gig.status));
  const spot = $derived(
    gig.sleepsAt &&
      spotLabel(gig.sleepsAt, gig.sleepsAt.position, {
        type: (type) => $content.lodgingType[type].value,
        numbered: (number) => $content.numbered({ number }).value,
      }),
  );
</script>

<div
  class="relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_8rem_5rem_11rem_9rem]"
>
  <time datetime={gig.date} class="row-span-2 text-sm font-semibold tabular-nums sm:row-span-1">
    {format.date(gig.date)}
  </time>
  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: gig.id })}
      class="truncate font-semibold after:absolute after:inset-0"
    >
      {#if gig.status === "cancelled"}<del>{gig.title}</del>{:else}{gig.title}{/if}
    </a>
    {#if gig.venue}
      <span class="truncate text-sm text-muted">
        {[gig.venue.name, gig.venue.city].filter(Boolean).join(", ")}
      </span>
    {/if}
    {#if droppedOut}
      <span class="text-sm font-medium text-danger">{$content.droppedOut}</span>
    {/if}
  </div>
  <div class="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:contents">
    <StatusChip status={displayStatus(gig, today)} />
    <span class="flex items-center gap-1.5 tabular-nums">
      <Clock class="size-3.5 text-muted" />
      <span class="sr-only">{$content.getIn}</span>
      {gig.getIn || "–"}
    </span>
    <span class="flex min-w-0 items-center gap-1.5">
      <BedDouble class="size-3.5 shrink-0 text-muted" />
      <span class="sr-only">{$content.sleepingSpot}:</span>
      {#if gig.accommodationNotNeeded}
        <span class="text-muted">{$content.notNeeded}</span>
      {:else if spot}
        <span class="truncate">{spot}</span>
      {:else}
        <span class="text-warning">{$content.noSpot}</span>
      {/if}
    </span>
    <span class="flex min-w-0 items-center gap-1.5">
      <Car class="size-3.5 shrink-0 text-muted" />
      <span class="sr-only">{$content.car}:</span>
      {#if gig.car}
        <span class="truncate">{gig.car}</span>
      {:else}
        <span class="text-warning">{$content.noSeat}</span>
      {/if}
    </span>
  </div>
</div>
