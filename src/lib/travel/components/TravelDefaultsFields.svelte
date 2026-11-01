<script lang="ts">
  import { resolve } from "$app/paths";
  import { Check, Minus, Plus } from "@lucide/svelte";
  import { untrack } from "svelte";

  import Field from "#lib/components/Field.svelte";
  import { formatNumber } from "#lib/format.js";
  import { fuelTypes } from "#lib/labels.js";

  import type { Car } from "../car.types";
  import { scarceSeats, travelDefaultsDraft } from "../travel";
  import type { TravelDefaultsDraft, TravelSettings } from "../travel";
  import type { TravelDefaults } from "../travel.types";

  let {
    defaults,
    cars,
    settings,
    errors,
    values = $bindable(untrack(() => travelDefaultsDraft(defaults, settings))),
  }: {
    defaults: TravelDefaults;
    cars: Car[];
    settings: TravelSettings;
    errors: Record<string, string>;
    values?: TravelDefaultsDraft;
  } = $props();

  const selected = $derived(cars.filter((car) => values.carIds.includes(car.id)));
  const seats = $derived(scarceSeats(selected, values.people));

  function toggle(id: string) {
    const carIds = values.carIds.includes(id)
      ? values.carIds.filter((carId) => carId !== id)
      : [...values.carIds, id];
    values = { ...values, carIds };
  }

  function setPeople(people: number) {
    values = { ...values, people: Math.max(1, people) };
  }
</script>

<input type="hidden" name="carIds" value={JSON.stringify(values.carIds)} />
<input type="hidden" name="people" value={values.people} />

<div class="grid gap-5 sm:grid-cols-[auto_1fr]">
  <div class="flex flex-col gap-1.5">
    <span class="label">Personen</span>
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="btn w-10 btn-ghost px-0"
        onclick={() => setPeople(values.people - 1)}
        aria-label="Weniger"
      >
        <Minus class="size-4" />
      </button>
      <span class="w-8 text-center text-lg font-semibold tabular-nums">{values.people}</span>
      <button
        type="button"
        class="btn w-10 btn-ghost px-0"
        onclick={() => setPeople(values.people + 1)}
        aria-label="Mehr"
      >
        <Plus class="size-4" />
      </button>
    </div>
    <span class="text-xs text-muted">Band: {settings.bandSize}</span>
  </div>

  <div class="flex flex-col gap-1.5">
    <span class="label">Autos</span>
    {#if cars.length > 0}
      <div class="flex flex-wrap gap-2">
        {#each cars as car (car.id)}
          {@const active = values.carIds.includes(car.id)}
          <button
            type="button"
            class={[
              "flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
              active ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2",
            ]}
            onclick={() => toggle(car.id)}
            aria-pressed={active}
          >
            <span
              class={[
                "flex size-4 items-center justify-center rounded border",
                active ? "border-accent bg-accent text-accent-contrast" : "border-border",
              ]}
            >
              {#if active}<Check class="size-3" />{/if}
            </span>
            <span>
              <span class="font-medium">{car.name}</span>
              <span class="block text-xs text-muted">
                {fuelTypes[car.fuel]} · {formatNumber(car.consumption)} l/100 km{car.seats
                  ? ` · ${car.seats} Plätze`
                  : ""}
              </span>
            </span>
          </button>
        {/each}
      </div>
      {#if seats !== null}
        <span class="text-xs text-warning"
          >Nur {seats} Sitzplätze für {values.people} Personen.</span
        >
      {/if}
    {:else}
      <p class="text-sm text-muted">
        Noch keine Autos angelegt – <a
          href={resolve("/settings")}
          class="text-accent underline underline-offset-2">in den Einstellungen hinzufügen</a
        >.
      </p>
    {/if}
  </div>
</div>

<div class="grid gap-4 sm:grid-cols-2">
  <Field id="dieselPrice" label="Diesel (€/l)" error={errors.dieselPrice} hint="Leer = Standard">
    <input
      id="dieselPrice"
      name="dieselPrice"
      class="input"
      inputmode="decimal"
      bind:value={() => values.dieselPrice, (dieselPrice) => (values = { ...values, dieselPrice })}
      placeholder={formatNumber(settings.dieselPrice)}
    />
  </Field>
  <Field id="petrolPrice" label="Benzin (€/l)" error={errors.petrolPrice} hint="Leer = Standard">
    <input
      id="petrolPrice"
      name="petrolPrice"
      class="input"
      inputmode="decimal"
      bind:value={() => values.petrolPrice, (petrolPrice) => (values = { ...values, petrolPrice })}
      placeholder={formatNumber(settings.petrolPrice)}
    />
  </Field>
</div>
