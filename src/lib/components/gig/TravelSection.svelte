<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { Car as CarIcon, ExternalLink, LoaderCircle, Route } from "@lucide/svelte";

  import Fact from "#lib/components/Fact.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";
  import type { FuelPrices } from "#lib/deal.js";
  import { formatDuration, formatMoney, formatNumber } from "#lib/format.js";
  import type { GigTravel } from "#lib/gig/gig.types.js";
  import { fuelTypes } from "#lib/labels.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import type { Car } from "#lib/travel/car.types.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Venue } from "#lib/venue/venue.types.js";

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
    routeError,
    editing = $bindable(false),
  }: {
    travel: GigTravel;
    venue: Venue | null;
    leg: TourLeg | null;
    cars: Car[];
    settings: Settings;
    cost: number | null;
    people: number;
    prices: FuelPrices;
    errors: Record<string, string>;
    routeError?: string;
    editing?: boolean;
  } = $props();

  let routing = $state(false);

  const destination = $derived(
    venue ? [venue.name, venue.address, venue.city].filter(Boolean).join(", ") : "",
  );
  const origin = $derived(
    leg?.from
      ? [leg.from.venue?.name, leg.from.venue?.city].filter(Boolean).join(", ")
      : settings.homeAddress,
  );
  const mapsUrl = $derived(
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`,
  );
  const seats = $derived(travel.cars.reduce((sum, car) => sum + (car.seats ?? 0), 0));
  const fuels = $derived(
    travel.cars.length > 0
      ? [...new Set(travel.cars.map((car) => car.fuel))]
      : (Object.keys(fuelTypes) as (keyof typeof fuelTypes)[]),
  );
  const customPrice = $derived(travel.petrolPrice !== null || travel.dieselPrice !== null);
</script>

<Section id="fahrt" title="Fahrt" icon={CarIcon} action="?/travel" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          {#if travel.distanceKm !== null}
            <div class="text-lg font-semibold">
              {formatNumber(travel.distanceKm)} km · {formatDuration(travel.durationMin)}
            </div>
            <div class="text-xs text-muted">
              {leg ? `Anfahrt von ${leg.from?.title ?? "zu Hause"}` : "einfache Strecke"}
            </div>
            {#if leg?.returnsHome}
              <div class="mt-1 text-sm">
                {#if travel.returnKm === null}
                  <span class="text-warning">Heimfahrt fehlt – Route berechnen</span>
                {:else}
                  + {formatNumber(travel.returnKm)} km · {formatDuration(travel.returnMin)} Heimfahrt
                {/if}
              </div>
            {/if}
          {:else}
            <div class="text-sm text-muted">Noch keine Strecke.</div>
          {/if}
        </div>
        <form
          method="POST"
          action="?/route"
          use:enhance={() => {
            routing = true;
            return async ({ update }) => {
              await update();
              routing = false;
            };
          }}
        >
          <button
            type="submit"
            class="btn h-9 btn-ghost px-3"
            disabled={!venue || routing || !allowed("edit")}
          >
            {#if routing}<LoaderCircle class="size-4 animate-spin" />{:else}<Route
                class="size-4"
              />{/if}
            Route berechnen
          </button>
        </form>
        {#if venue && origin}
          <OutboundLink
            href={mapsUrl}
            class="btn-icon"
            aria-label="In Google Maps öffnen"
            title="In Google Maps öffnen"
          >
            <ExternalLink class="size-4" />
          </OutboundLink>
        {/if}
      </div>
      {#if routeError}<p class="text-sm text-danger">{routeError}</p>{/if}
      {#if !settings.homeAddress}
        <p class="text-xs text-muted">
          Für die Route fehlt die Startadresse –
          <a href={resolve("/settings")} class="text-accent underline underline-offset-2"
            >in den Einstellungen eintragen</a
          >.
        </p>
      {/if}
      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-4">
        <Fact label="Personen">{people}</Fact>
        <Fact label="Autos">
          {travel.cars.length > 0 ? travel.cars.map((car) => car.name).join(", ") : "keine"}
          {#if seats > 0 && seats < people}
            <span class="block text-xs text-warning">nur {seats} Sitzplätze</span>
          {/if}
        </Fact>
        <Fact label="Spritpreis">
          {fuels.map((fuel) => `${fuelTypes[fuel]} ${formatNumber(prices[fuel])}`).join(" · ")} €/l{customPrice
            ? " (angepasst)"
            : ""}
        </Fact>
        <Fact label="Fahrtkosten">
          <span class="font-semibold">{formatMoney(cost)}</span>
          {#if travel.tolls}<span class="text-xs text-muted">
              inkl. {formatMoney(travel.tolls)} Maut/Parken</span
            >{/if}
        </Fact>
      </dl>
    </div>
  {/snippet}
  {#snippet form()}
    <TravelForm {travel} {leg} {cars} {settings} {errors} />
  {/snippet}
</Section>
