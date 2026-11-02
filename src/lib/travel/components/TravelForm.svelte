<script lang="ts">
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
  import { parseNumber } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";

  import type { Car } from "../car.types";
  import { fuelPrices, travelCost, travelDefaultsDraft, tripOf } from "../travel";
  import type { TravelSettings } from "../travel";
  import type { GigTravel } from "../travel.types";
  import TravelDefaultsFacts from "./TravelDefaultsFacts.svelte";
  import TravelDefaultsFields from "./TravelDefaultsFields.svelte";

  let {
    travel,
    leg,
    cars,
    settings,
    people,
    errors,
  }: {
    travel: GigTravel;
    leg: TourLeg | null;
    cars: Car[];
    settings: TravelSettings;
    people: number;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("TravelForm");
  const format = useFormat();

  const trip = $state(
    untrack(() => ({
      distanceKm: format.number(travel.distanceKm),
      returnKm: format.number(travel.returnKm),
      tolls: format.number(travel.tolls),
    })),
  );
  let defaults = $state(untrack(() => travelDefaultsDraft(travel, format.number)));
  let ownTravel = $state(untrack(() => travel.ownTravel));

  const tourTravel = $derived(ownTravel ? null : (leg?.travel ?? null));
  const tourPrices = $derived(tourTravel && fuelPrices(tourTravel, settings));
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
      tourPrices ??
        fuelPrices(
          {
            petrolPrice: parseNumber(defaults.petrolPrice),
            dieselPrice: parseNumber(defaults.dieselPrice),
          },
          settings,
        ),
    ),
  );
</script>

{#if leg}
  <input type="hidden" name="ownTravel" value={ownTravel ? "on" : ""} />
{/if}

{#if leg && tourTravel && tourPrices}
  <div class="flex flex-col gap-3 rounded-xl border border-border p-4">
    <div class="flex flex-wrap items-center gap-3">
      <p class="flex-1 text-sm text-muted">
        {$content.fromTour({ tour: leg.tour.name })}
      </p>
      <button type="button" class="btn h-9 btn-ghost px-3" onclick={() => (ownTravel = true)}>
        {$content.override}
      </button>
    </div>
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      <TravelDefaultsFacts
        cars={tourTravel.cars}
        {people}
        prices={tourPrices}
        customPrice={tourTravel.petrolPrice !== null || tourTravel.dieselPrice !== null}
        muted
      />
    </dl>
  </div>
{:else}
  {#if leg}
    <div class="flex flex-wrap items-center gap-3">
      <p class="flex-1 text-sm text-muted">{$content.own}</p>
      <button type="button" class="btn h-9 btn-ghost px-3" onclick={() => (ownTravel = false)}>
        {$content.revert}
      </button>
    </div>
  {/if}
  <TravelDefaultsFields
    defaults={travel}
    {cars}
    {settings}
    {people}
    {errors}
    bind:values={defaults}
  />
{/if}

<div class="grid gap-4 sm:grid-cols-3">
  <Field
    id="distanceKm"
    label={leg ? $content.legDistance : $content.distance}
    error={errors.distanceKm}
    hint={leg ? $content.from({ origin: leg.from?.title ?? $content.home }) : undefined}
  >
    <input
      id="distanceKm"
      name="distanceKm"
      class="input"
      inputmode="decimal"
      bind:value={trip.distanceKm}
    />
  </Field>
  <Field id="durationMin" label={$content.duration} error={errors.durationMin}>
    <input
      id="durationMin"
      name="durationMin"
      class="input"
      inputmode="numeric"
      value={format.number(travel.durationMin)}
    />
  </Field>
  {#if leg?.returnsHome}
    <Field id="returnKm" label={$content.returnKm} error={errors.returnKm}>
      <input
        id="returnKm"
        name="returnKm"
        class="input"
        inputmode="decimal"
        bind:value={trip.returnKm}
      />
    </Field>
    <Field id="returnMin" label={$content.returnMin} error={errors.returnMin}>
      <input
        id="returnMin"
        name="returnMin"
        class="input"
        inputmode="numeric"
        value={format.number(travel.returnMin)}
      />
    </Field>
  {/if}
  <Field id="tolls" label={$content.tolls} error={errors.tolls}>
    <input id="tolls" name="tolls" class="input" inputmode="decimal" bind:value={trip.tolls} />
  </Field>
</div>

<div class="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-accent-soft p-4">
  <span class="text-xs text-muted">
    {#if !leg}
      {$content.roundTrip}
    {:else if leg.returnsHome}
      {$content.thereAndHome}
    {:else}
      {$content.onlyThere}
    {/if}
  </span>
  <span class="text-lg font-semibold">{format.money(cost)}</span>
</div>
