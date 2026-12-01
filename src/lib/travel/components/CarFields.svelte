<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { fuelTypes } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Car } from "../car.types";

  let {
    car,
    values,
    errors,
  }: { car?: Car; values?: Record<string, string>; errors: Record<string, string> } = $props();

  const content = useIntlayer("CarFields");
  const format = useFormat();

  const value = (key: "consumption" | "ratePerKm" | "seats" | "electricityPrice") =>
    values?.[key] ?? format.number(car?.[key] ?? null);

  const fuelOptions = $derived(
    Object.fromEntries(fuelTypes.map((key) => [key, $content.fuelType[key]])),
  );

  let fuel = $derived<unknown>(values?.fuel ?? car?.fuel ?? "diesel");
  const electric = $derived(fuel === "electric");
</script>

<div class="grid gap-3 sm:grid-cols-4">
  <Field label={$content.name} error={errors.name} class="sm:col-span-4">
    <Input
      name="name"
      value={values?.name ?? car?.name ?? ""}
      placeholder={$content.placeholder}
      required
    />
  </Field>
  <Field label={$content.fuel}>
    <Select name="fuel" options={fuelOptions} bind:value={fuel} />
  </Field>
  <Field
    label={electric ? $content.electricConsumption : $content.consumption}
    error={errors.consumption}
  >
    <Input name="consumption" inputmode="decimal" value={value("consumption")} required />
  </Field>
  {#if electric}
    <Field
      label={$content.electricityPrice}
      error={errors.electricityPrice}
      hint={$content.electricityPriceHint}
    >
      <Input name="electricityPrice" inputmode="decimal" value={value("electricityPrice")} />
    </Field>
  {/if}
  <Field label={$content.ratePerKm} error={errors.ratePerKm}>
    <Input name="ratePerKm" inputmode="decimal" value={value("ratePerKm")} />
  </Field>
  <Field label={$content.seats} error={errors.seats}>
    <Input name="seats" inputmode="numeric" value={value("seats")} />
  </Field>
</div>
