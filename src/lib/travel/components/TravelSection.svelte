<script lang="ts">
  import { resolve } from "$app/paths";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Car as CarIcon, ExternalLink } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import { routeDestination } from "../travel";
  import type { FuelPrices } from "../travel";
  import type { GigTravel } from "../travel.types";
  import TravelDefaultsFacts from "./TravelDefaultsFacts.svelte";
  import TravelForm from "./TravelForm.svelte";

  let {
    travel,
    venue,
    leg,
    cars,
    settings,
    cost,
    people,
    prices,
    errors,
    seats,
    editing = $bindable(false),
  }: {
    travel: GigTravel;
    venue: Venue | null;
    leg: TourLeg | null;
    cars: GigTravel["cars"];
    settings: Settings;
    cost: number | null;
    people: number;
    prices: FuelPrices;
    errors: Record<string, string>;
    seats?: Snippet;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("TravelSection");
  const format = useFormat();

  const destination = $derived(routeDestination(venue));
  const origin = $derived(
    leg?.from
      ? [leg.from.venue?.name, leg.from.venue?.city].filter(Boolean).join(", ")
      : settings.homeAddress,
  );
  const mapsUrl = $derived(
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`,
  );
  const customPrice = $derived(travel.petrolPrice !== null || travel.dieselPrice !== null);
  const inherited = $derived(leg !== null && !travel.ownTravel);
</script>

<Section id="travel" title={$content.title} icon={CarIcon} action="?/travel" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          {#if travel.distanceKm !== null}
            <div class="text-lg font-semibold">
              {format.number(travel.distanceKm)} km · {format.duration(travel.durationMin)}
            </div>
            <div class="text-xs text-muted">
              {leg ? $content.from({ origin: leg.from?.title ?? $content.home }) : $content.oneWay}
            </div>
            {#if leg?.returnsHome}
              <div class="mt-1 text-sm">
                {#if travel.returnKm === null}
                  <span class="text-warning">{$content.returnMissing}</span>
                {:else}
                  + {format.number(travel.returnKm)} km · {format.duration(travel.returnMin)}
                  {$content.returnTrip}
                {/if}
              </div>
            {/if}
          {:else if !venue}
            <div class="text-sm text-muted">{$content.waitingForVenue}</div>
          {:else if !travel.routeError}
            <div class="text-sm text-muted">{$content.noRoute}</div>
          {/if}
        </div>
        {#if venue && origin}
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
      {#if travel.routeError && !(travel.routeError === "noHome" && !settings.homeAddress)}
        <Message tone="warning">{$content.routeProblem[travel.routeError]}</Message>
      {/if}
      {#if errors._}<Message tone="danger">{errors._}</Message>{/if}
      {#if !settings.homeAddress}
        <Message tone="warning">
          {$content.noHomeAddress}
          {#if allowed("manageUsers")}
            <Link href={resolve("/settings")}>{$content.enterInSettings}</Link>.
          {:else}
            {$content.askAdmin}.
          {/if}
        </Message>
      {/if}
      {#if leg && inherited}
        <p class="text-xs text-muted">
          {$content.inheritedBefore}
          <Link href={resolve("/tours/[id]", { id: leg.tour.id })}>{leg.tour.name}</Link>
          {$content.inheritedAfter}
        </p>
      {/if}
      <FactList columns={4} class="grid-cols-2">
        <TravelDefaultsFacts cars={travel.cars} {people} {prices} {customPrice} muted={inherited} />
        <Fact label={$content.travelCost}>
          <span class="font-semibold">{format.money(cost)}</span>
          {#if travel.tolls}<span class="text-xs text-muted">
              {$content.includingTolls({ tolls: format.money(travel.tolls) })}
            </span>{/if}
        </Fact>
      </FactList>
      {@render seats?.()}
    </div>
  {/snippet}
  {#snippet form()}
    <TravelForm {travel} {leg} {cars} {settings} {people} {errors} />
  {/snippet}
</Section>
