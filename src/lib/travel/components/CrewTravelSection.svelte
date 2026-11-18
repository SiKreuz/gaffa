<script lang="ts">
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { Car as CarIcon, ExternalLink } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import type { CrewTravel } from "../travel.types";

  let { travel, venue }: { travel: CrewTravel; venue: Venue | null } = $props();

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
      {#if travel.cars.length > 0}
        <FactList columns={2}>
          <Fact label={$content.cars}>{travel.cars.map((car) => car.name).join(", ")}</Fact>
        </FactList>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}{/snippet}
</Section>
