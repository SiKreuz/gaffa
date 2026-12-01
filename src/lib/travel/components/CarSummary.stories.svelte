<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCar } from "#lib/testing/fixtures.js";

  import CarSummary from "./CarSummary.svelte";

  const de = getIntlayer("CarSummary", "de");
  const en = getIntlayer("CarSummary", "en");

  const { Story } = defineMeta({
    title: "Travel/CarSummary",
    component: CarSummary,
    args: { car: buildCar({ fuel: "diesel", consumption: 8, seats: 5, ratePerKm: 0.3 }) },
  });
</script>

<Story
  name="Fuel"
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(de.fuelType.diesel);
    await expect(canvasElement).toHaveTextContent(de.consumption({ value: "8" }));
    await expect(canvasElement).toHaveTextContent(/0,3\s€\/km/u);
    await expect(canvasElement).toHaveTextContent(de.seatCount(5));
    await expect(canvasElement).not.toHaveTextContent("kWh");
  }}
/>

<Story
  name="Electric"
  args={{
    car: buildCar({
      fuel: "electric",
      consumption: 18,
      electricityPrice: 0.39,
      ratePerKm: null,
      seats: null,
    }),
  }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(de.fuelType.electric);
    await expect(canvasElement).toHaveTextContent(de.electricConsumption({ value: "18" }));
    await expect(canvasElement).toHaveTextContent(/0,39\s€\/kWh/u);
    await expect(canvasElement).not.toHaveTextContent("€/km");
  }}
/>

<Story
  name="ElectricWithoutPrice"
  args={{ car: buildCar({ fuel: "electric", consumption: 18, electricityPrice: null }) }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(de.electricConsumption({ value: "18" }));
    await expect(canvasElement).not.toHaveTextContent("€/kWh");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ car: buildCar({ fuel: "electric", consumption: 18.5, electricityPrice: 0.39 }) }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(en.fuelType.electric);
    await expect(canvasElement).toHaveTextContent(en.electricConsumption({ value: "18.5" }));
  }}
/>
