<script lang="ts">
  import { resolve } from "$app/paths";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Check } from "@lucide/svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { CarId } from "#lib/ids.js";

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

  function toggle(id: CarId) {
    const carIds = values.carIds.includes(id)
      ? values.carIds.filter((carId) => carId !== id)
      : [...values.carIds, id];
    values = { ...values, carIds };
  }
</script>

<input type="hidden" name="carIds" value={JSON.stringify(values.carIds)} />

<div class="flex flex-col gap-1.5">
  <Label>{$content.cars}</Label>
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
              {$content.fuelType[car.fuel]} · {format.number(car.consumption)} l/100 km{car.ratePerKm ===
              null
                ? ""
                : ` · ${$content.ratePerKm({ value: format.money(car.ratePerKm) })}`}{car.seats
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
      <Link href={resolve("/cars")}>{$content.addCars}</Link>.
    </p>
  {/if}
</div>

<div class="grid gap-4 sm:grid-cols-2">
  <Field label={$content.dieselPrice} error={errors.dieselPrice} hint={$content.emptyIsDefault}>
    <Input
      name="dieselPrice"
      inputmode="decimal"
      bind:value={() => values.dieselPrice, (dieselPrice) => (values = { ...values, dieselPrice })}
      placeholder={format.number(settings.dieselPrice)}
    />
  </Field>
  <Field label={$content.petrolPrice} error={errors.petrolPrice} hint={$content.emptyIsDefault}>
    <Input
      name="petrolPrice"
      inputmode="decimal"
      bind:value={() => values.petrolPrice, (petrolPrice) => (values = { ...values, petrolPrice })}
      placeholder={format.number(settings.petrolPrice)}
    />
  </Field>
</div>
