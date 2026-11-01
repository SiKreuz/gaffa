<script lang="ts">
  import { untrack } from "svelte";

  import Field from "#lib/components/Field.svelte";
  import { formatMoney, formatNumber, parseNumber } from "#lib/format.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";

  import type { Car } from "../car.types";
  import { effectiveTravelSettings, travelCost, travelDefaultsDraft, tripOf } from "../travel";
  import type { TravelSettings } from "../travel";
  import type { GigTravel } from "../travel.types";
  import TravelDefaultsFacts from "./TravelDefaultsFacts.svelte";
  import TravelDefaultsFields from "./TravelDefaultsFields.svelte";

  let {
    travel,
    leg,
    cars,
    settings,
    errors,
  }: {
    travel: GigTravel;
    leg: TourLeg | null;
    cars: Car[];
    settings: TravelSettings;
    errors: Record<string, string>;
  } = $props();

  const trip = $state(
    untrack(() => ({
      distanceKm: formatNumber(travel.distanceKm),
      returnKm: formatNumber(travel.returnKm),
      tolls: formatNumber(travel.tolls),
    })),
  );
  let defaults = $state(untrack(() => travelDefaultsDraft(travel, settings)));
  let ownTravel = $state(untrack(() => travel.ownTravel));

  const tourTravel = $derived(ownTravel ? null : (leg?.travel ?? null));
  const tourSettings = $derived(tourTravel && effectiveTravelSettings(tourTravel, settings));
  const selected = $derived(
    tourTravel ? tourTravel.cars : cars.filter((car) => defaults.carIds.includes(car.id)),
  );
  const cost = $derived(
    travelCost(
      tripOf(
        {
          distanceKm: parseNumber(trip.distanceKm),
          returnKm: parseNumber(trip.returnKm),
          tolls: parseNumber(trip.tolls),
        },
        leg,
      ),
      selected,
      tourSettings?.prices ??
        effectiveTravelSettings(
          {
            petrolPrice: parseNumber(defaults.petrolPrice),
            dieselPrice: parseNumber(defaults.dieselPrice),
          },
          settings,
        ).prices,
    ),
  );
</script>

{#if leg}
  <input type="hidden" name="ownTravel" value={ownTravel ? "on" : ""} />
{/if}

{#if leg && tourTravel && tourSettings}
  <div class="flex flex-col gap-3 rounded-xl border border-border p-4">
    <div class="flex flex-wrap items-center gap-3">
      <p class="flex-1 text-sm text-muted">
        Autos, Personen und Spritpreis kommen von der Tour „{leg.tour.name}“.
      </p>
      <button type="button" class="btn h-9 btn-ghost px-3" onclick={() => (ownTravel = true)}>
        Für diesen Gig anpassen
      </button>
    </div>
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      <TravelDefaultsFacts
        cars={tourTravel.cars}
        people={tourSettings.people}
        prices={tourSettings.prices}
        customPrice={tourTravel.petrolPrice !== null || tourTravel.dieselPrice !== null}
        muted
      />
    </dl>
  </div>
{:else}
  {#if leg}
    <div class="flex flex-wrap items-center gap-3">
      <p class="flex-1 text-sm text-muted">
        Eigene Autos, Personen und Spritpreise für diesen Gig.
      </p>
      <button type="button" class="btn h-9 btn-ghost px-3" onclick={() => (ownTravel = false)}>
        Wieder von Tour übernehmen
      </button>
    </div>
  {/if}
  <TravelDefaultsFields defaults={travel} {cars} {settings} {errors} bind:values={defaults} />
{/if}

<div class="grid gap-4 sm:grid-cols-3">
  <Field
    id="distanceKm"
    label={leg ? "Anfahrt (km)" : "Strecke (km, einfach)"}
    error={errors.distanceKm}
    hint={leg ? `von ${leg.from?.title ?? "zu Hause"}` : undefined}
  >
    <input
      id="distanceKm"
      name="distanceKm"
      class="input"
      inputmode="decimal"
      bind:value={trip.distanceKm}
    />
  </Field>
  <Field id="durationMin" label="Fahrzeit (min)" error={errors.durationMin}>
    <input
      id="durationMin"
      name="durationMin"
      class="input"
      inputmode="numeric"
      value={formatNumber(travel.durationMin)}
    />
  </Field>
  {#if leg?.returnsHome}
    <Field id="returnKm" label="Heimfahrt (km)" error={errors.returnKm}>
      <input
        id="returnKm"
        name="returnKm"
        class="input"
        inputmode="decimal"
        bind:value={trip.returnKm}
      />
    </Field>
    <Field id="returnMin" label="Heimfahrt (min)" error={errors.returnMin}>
      <input
        id="returnMin"
        name="returnMin"
        class="input"
        inputmode="numeric"
        value={formatNumber(travel.returnMin)}
      />
    </Field>
  {/if}
  <Field id="tolls" label="Maut / Parken (€)" error={errors.tolls}>
    <input id="tolls" name="tolls" class="input" inputmode="decimal" bind:value={trip.tolls} />
  </Field>
</div>

<div class="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-accent-soft p-4">
  <span class="text-xs text-muted">
    {#if !leg}
      Hin & zurück, je Auto mit eigenem Verbrauch
    {:else if leg.returnsHome}
      Anfahrt und Heimfahrt, je Auto mit eigenem Verbrauch
    {:else}
      Nur Anfahrt – danach geht es zum nächsten Tour-Gig
    {/if}
  </span>
  <span class="text-lg font-semibold">{formatMoney(cost)}</span>
</div>
