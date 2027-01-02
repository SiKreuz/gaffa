<script lang="ts">
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Car as CarIcon, ExternalLink } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Member } from "#lib/user/user.types.js";
  import type { CrewVenue } from "#lib/venue/venue.types.js";

  import type { CrewTravel } from "../travel.types";
  import CarSeats from "./CarSeats.svelte";

  let {
    travel,
    venue,
    cost = null,
    roundTrip = false,
    members = [],
    coming = [],
    userId,
    errors,
  }: {
    travel: CrewTravel;
    venue: CrewVenue | null;
    cost?: number | null;
    roundTrip?: boolean;
    members?: Member[];
    coming?: UserId[];
    userId?: UserId;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("CrewTravelSection");
  const format = useFormat();

  const destination = $derived(
    venue ? [venue.name, venue.address, venue.city].filter(Boolean).join(", ") : "",
  );
  const mapsUrl = $derived(
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`,
  );
</script>

<Section id="travel" title={$content.title} icon={CarIcon}>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          {#if travel.distanceKm !== null}
            <div class="text-lg font-semibold">
              {format.number(travel.distanceKm)} km · {format.duration(travel.durationMin)}
            </div>
            <div class="text-xs text-muted">{$content.oneWay}</div>
            {#if travel.returnKm !== null}
              <div class="mt-1 text-sm">
                + {format.number(travel.returnKm)} km · {format.duration(travel.returnMin)}
                {$content.returnTrip}
              </div>
            {/if}
          {:else}
            <div class="text-sm text-muted">{$content.noRoute}</div>
          {/if}
        </div>
        {#if destination}
          <IconButton
            href={mapsUrl}
            external
            label={$content.openInMaps.value}
            title={$content.openInMaps}
          >
            <ExternalLink />
          </IconButton>
        {/if}
      </div>
      {#if cost !== null}
        <div class="text-sm">
          <p class="flex items-baseline justify-between gap-3">
            <span class="text-muted">{$content.travelCost}</span>
            <span class="font-semibold">{format.amount(cost)}</span>
          </p>
          {#if roundTrip}<p class="text-xs text-muted">{$content.roundTrip}</p>{/if}
        </div>
      {/if}
      <CarSeats cars={travel.cars} passengers={travel.passengers} {members} {coming} {userId} />
      {#if errors._}<Message tone="danger">{errors._}</Message>{/if}
    </div>
  {/snippet}
  {#snippet form()}{/snippet}
</Section>
