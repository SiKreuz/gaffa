<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCar } from "#lib/testing/fixtures.js";

  import CarFields from "./CarFields.svelte";

  const de = getIntlayer("CarFields", "de");
  const en = getIntlayer("CarFields", "en");
  const { validation } = getIntlayer("messages", "de");

  const car = buildCar({ fuel: "petrol", consumption: 7.5, seats: 5, ratePerKm: 0.3 });

  const { Story } = defineMeta({
    title: "Travel/CarFields",
    component: CarFields,
    args: { car, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(car.name);
    await expect(canvas.getByRole("combobox", { name: de.fuel })).toHaveValue("petrol");
    await expect(canvas.getByRole("textbox", { name: de.consumption })).toHaveValue("7,5");
    await expect(canvas.getByRole("textbox", { name: de.ratePerKm })).toHaveValue("0,3");
    await expect(canvas.getByRole("textbox", { name: de.seats })).toHaveValue("5");
  }}
/>

<Story
  name="Empty"
  args={{ car: undefined }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("");
    await expect(canvas.getByRole("combobox", { name: de.fuel })).toHaveValue("diesel");
    await expect(canvas.getByRole("textbox", { name: de.consumption })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.ratePerKm })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.seats })).toHaveValue("");
  }}
/>

<Story
  name="Invalid"
  args={{
    values: { name: "Golf", fuel: "diesel", consumption: "", seats: "4" },
    errors: { consumption: validation.consumptionRequired },
  }}
  play={async ({ canvas }) => {
    const consumption = canvas.getByRole("textbox", { name: de.consumption });
    await expect(consumption).toHaveAccessibleDescription(validation.consumptionRequired);
    await expect(consumption).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("Golf");
    await expect(canvas.getByRole("combobox", { name: de.fuel })).toHaveValue("diesel");
    await expect(canvas.getByRole("textbox", { name: de.seats })).toHaveValue("4");
  }}
/>

<Story
  name="Electric"
  args={{ car: buildCar({ fuel: "electric", consumption: 18, electricityPrice: 0.39 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: de.fuel })).toHaveValue("electric");
    await expect(canvas.getByRole("textbox", { name: de.electricConsumption })).toHaveValue("18");
    await expect(canvas.getByRole("textbox", { name: de.electricityPrice })).toHaveValue("0,39");
    await expect(
      canvas.getByRole("textbox", { name: de.electricityPrice }),
    ).toHaveAccessibleDescription(de.electricityPriceHint);
  }}
/>

<Story
  name="Switching to electric"
  args={{ car: undefined }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("textbox", { name: de.electricityPrice })).toBeNull();

    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.fuel }), "electric");

    await expect(canvas.getByRole("textbox", { name: de.electricityPrice })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.electricConsumption })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.consumption })).toHaveValue("7.5");
    await expect(canvas.getByRole("textbox", { name: en.ratePerKm })).toHaveValue("0.3");
  }}
/>
