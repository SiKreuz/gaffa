<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildCar, buildSettings, buildTravelDefaults } from "#lib/testing/fixtures.js";

  import TravelDefaultsFields from "./TravelDefaultsFields.svelte";

  const de = getIntlayer("TravelDefaultsFields", "de");
  const en = getIntlayer("TravelDefaultsFields", "en");
  const { validation } = getIntlayer("messages", "de");
  const navigation = getIntlayer("navigation", "de");

  const van = buildCar({ seats: 3, ratePerKm: 0.3 });
  const golf = buildCar({ seats: null });

  const { Story } = defineMeta({
    title: "Travel/TravelDefaultsFields",
    component: TravelDefaultsFields,
    args: {
      cars: [van, golf],
      settings: buildSettings({ dieselPrice: 1.7 }),
      people: 5,
      errors: {},
      defaults: buildTravelDefaults({ cars: [van] }),
    },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvas.getByRole("button", { name: (name) => name.includes(van.name) }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: (name) => name.includes(golf.name) }));
    await expect(posted(canvasElement, "carIds")).toStrictEqual([van.id, golf.id]);
    await expect(canvas.queryByRole("button", { name: navigation.more })).toBeNull();
    await expect(canvas.getByText(de.scarceSeats({ seats: 3, people: 5 }))).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.dieselPrice })).toHaveAttribute(
      "placeholder",
      "1,7",
    );
  }}
/>

<Story
  name="MileageRate"
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: (name) => name.includes(van.name) }),
    ).toHaveTextContent(/0,3\s€\/km/u);
    await expect(
      canvas.getByRole("button", { name: (name) => name.includes(golf.name) }),
    ).not.toHaveTextContent("€/km");
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { dieselPrice: validation.invalidNumber } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.invalidNumber)).toBeVisible();
  }}
/>

<Story
  name="NoCars"
  args={{ cars: [], defaults: buildTravelDefaults() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.addCars })).toHaveAttribute("href", "/cars");
  }}
/>

<Story
  name="Tour"
  args={{ people: null, defaults: buildTravelDefaults({ cars: [van] }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.scarceSeats({ seats: 3, people: 5 }))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ defaults: buildTravelDefaults({ cars: [van], petrolPrice: 1.85 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.cars)).toBeVisible();
    await expect(canvas.getByText(/^Diesel · .+ l\/100 km · €0\.3\/km · 3 seats$/)).toBeVisible();
    await expect(canvas.getByText(en.scarceSeats({ seats: 3, people: 5 }))).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.dieselPrice })).toHaveAttribute(
      "placeholder",
      "1.7",
    );
    await expect(canvas.getByRole("textbox", { name: en.petrolPrice })).toHaveValue("1.85");
  }}
/>
