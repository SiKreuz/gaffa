<script lang="ts">
  import { resolve } from "$app/paths";
  import { Check } from "@lucide/svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Car } from "../car.types";
  import { scarceSeats, travelDefaultsDraft } from "../travel";
  import type { TravelDefaultsDraft, TravelSettings } from "../travel";
  import type { TravelDefaults } from "../travel.types";

  const content = useIntlayer("TravelDefaultsFields");
  const format = useFormat();

  let {
    defaults,
    cars,
    settings,
    people,
    errors,
    values = $bindable(untrack(() => travelDefaultsDraft(defaults, format.number))),
  }: {
    defaults: TravelDefaults;
    cars: Car[];
    settings: TravelSettings;
    people: number | null;
    errors: Record<string, string>;
    values?: TravelDefaultsDraft;
  } = $props();

  const selected = $derived(cars.filter((car) => values.carIds.includes(car.id)));
  const seats = $derived(people === null ? null : scarceSeats(selected, people));

  function toggle(id: string) {
    const carIds = values.carIds.includes(id)
      ? values.carIds.filter((carId) => carId !== id)
      : [...values.carIds, id];
    values = { ...values, carIds };
  }
</script>

<input type="hidden" name="carIds" value={JSON.stringify(values.carIds)} />

<div class="flex flex-col gap-1.5">
  <span class="label">{$content.cars}</span>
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
              {$content.fuelType[car.fuel]} · {format.number(car.consumption)} l/100 km{car.seats
                ? ` · ${$content.seats({ seats: car.seats })}`
                : ""}
            </span>
          </span>
        </button>
      {/each}
    </div>
    {#if seats !== null}
      <span class="text-xs text-warning">{$content.scarceSeats({ seats, people })}</span>
    {/if}
  {:else}
    <p class="text-sm text-muted">
      {$content.noCars}
      <a href={resolve("/settings")} class="text-accent underline underline-offset-2"
        >{$content.addInSettings}</a
      >.
    </p>
  {/if}
</div>

<div class="grid gap-4 sm:grid-cols-2">
  <Field
    id="dieselPrice"
    label={$content.dieselPrice}
    error={errors.dieselPrice}
    hint={$content.emptyIsDefault}
  >
    <input
      id="dieselPrice"
      name="dieselPrice"
      class="input"
      inputmode="decimal"
      bind:value={() => values.dieselPrice, (dieselPrice) => (values = { ...values, dieselPrice })}
      placeholder={format.number(settings.dieselPrice)}
    />
  </Field>
  <Field
    id="petrolPrice"
    label={$content.petrolPrice}
    error={errors.petrolPrice}
    hint={$content.emptyIsDefault}
  >
    <input
      id="petrolPrice"
      name="petrolPrice"
      class="input"
      inputmode="decimal"
      bind:value={() => values.petrolPrice, (petrolPrice) => (values = { ...values, petrolPrice })}
      placeholder={format.number(settings.petrolPrice)}
    />
  </Field>
</div>
