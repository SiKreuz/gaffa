<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { House } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { todayIso } from "#lib/format.js";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { PlannedLeg } from "../tour";
  import type { TourStop } from "../tour.types";

  let { legs }: { legs: PlannedLeg[] } = $props();

  const content = useIntlayer("TourStopList");
  const format = useFormat();

  const originName = (stop: TourStop | null) =>
    stop ? (stop.venue?.name ?? stop.title) : $content.home.value;
</script>

<Card as="ol" divided>
  {#each legs as leg (leg.stop.id)}
    <li class="flex flex-col gap-1 px-5 py-3.5">
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span class="text-sm text-muted tabular-nums">{format.date(leg.stop.date)}</span>
        <span class="flex flex-wrap items-center gap-2">
          {#if leg.stop.ownTravel}
            <Badge tone="neutral">{$content.ownTravel}</Badge>
          {/if}
          <StatusChip status={displayStatus(leg.stop, todayIso())} />
        </span>
      </div>
      <Link href={resolve("/gigs/[id]", { id: leg.stop.id })} variant="quiet" class="font-medium">
        {leg.stop.title}
      </Link>
      <div class="flex flex-wrap gap-x-4 text-sm text-muted">
        <span>
          {$content.from({ origin: originName(leg.from) })}{leg.stop.distanceKm === null
            ? ` · ${$content.distanceMissing.value}`
            : ` · ${format.number(leg.stop.distanceKm)} km`}
        </span>
        {#if leg.returnsHome}
          <span class="flex items-center gap-1">
            <House class="size-3.5" />
            {leg.stop.returnKm === null
              ? $content.returnMissing
              : $content.kmHome({ km: format.number(leg.stop.returnKm) })}
          </span>
        {/if}
        <span class="ml-auto font-medium text-text">{format.money(leg.cost)}</span>
      </div>
      {#if leg.stop.routeError}
        <p class="text-sm text-warning">{$content.routeProblem[leg.stop.routeError]}</p>
      {/if}
    </li>
  {/each}
</Card>
