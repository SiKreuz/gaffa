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

  const value = (key: "consumption" | "seats") =>
    values?.[key] ?? format.number(car?.[key] ?? null);

  const fuelOptions = $derived(
    Object.fromEntries(fuelTypes.map((key) => [key, $content.fuelType[key]])),
  );
</script>

<div class="grid gap-3 sm:grid-cols-[1fr_7rem_9rem_6rem]">
  <Field label={$content.name} error={errors.name}>
    <Input
      name="name"
      value={values?.name ?? car?.name ?? ""}
      placeholder={$content.placeholder}
      required
    />
  </Field>
  <Field label={$content.fuel}>
    <Select name="fuel" options={fuelOptions} value={values?.fuel ?? car?.fuel ?? "diesel"} />
  </Field>
  <Field label={$content.consumption} error={errors.consumption}>
    <Input name="consumption" inputmode="decimal" value={value("consumption")} required />
  </Field>
  <Field label={$content.seats} error={errors.seats}>
    <Input name="seats" inputmode="numeric" value={value("seats")} />
  </Field>
</div>
