<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { Car as CarIcon, ExternalLink, LoaderCircle, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Fact from "#lib/components/Fact.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import type { Car } from "../car.types";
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
    editing?: boolean;
  } = $props();

  const content = useIntlayer("TravelSection");
  const format = useFormat();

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
          {:else}
            <div class="text-sm text-muted">{$content.noRoute}</div>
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
            {$content.calculateRoute}
          </button>
        </form>
        {#if venue && origin}
          <OutboundLink
            href={mapsUrl}
            class="btn-icon"
            aria-label={$content.openInMaps.value}
            title={$content.openInMaps}
          >
            <ExternalLink class="size-4" />
          </OutboundLink>
        {/if}
      </div>
      {#if errors._}<p class="text-sm text-danger">{errors._}</p>{/if}
      {#if !settings.homeAddress}
        <p class="text-xs text-muted">
          {$content.noHomeAddress}
          <a href={resolve("/settings")} class="text-accent underline underline-offset-2"
            >{$content.enterInSettings}</a
          >.
        </p>
      {/if}
      {#if leg && inherited}
        <p class="text-xs text-muted">
          {$content.inheritedBefore}
          <a
            href={resolve("/tours/[id]", { id: leg.tour.id })}
            class="text-accent underline underline-offset-2">{leg.tour.name}</a
          >
          {$content.inheritedAfter}
        </p>
      {/if}
      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-4">
        <TravelDefaultsFacts cars={travel.cars} {people} {prices} {customPrice} muted={inherited} />
        <Fact label={$content.travelCost}>
          <span class="font-semibold">{format.money(cost)}</span>
          {#if travel.tolls}<span class="text-xs text-muted">
              {$content.includingTolls({ tolls: format.money(travel.tolls) })}</span
            >{/if}
        </Fact>
      </dl>
    </div>
  {/snippet}
  {#snippet form()}
    <TravelForm {travel} {leg} {cars} {settings} {people} {errors} />
  {/snippet}
</Section>
