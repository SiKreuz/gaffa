<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildCar, buildSettings, buildTravelDefaults } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TourTravelSection from "./TourTravelSection.svelte";

  const van = buildCar({ name: "Bandbus", fuel: "diesel" });
  const golf = buildCar({ name: "Golf", fuel: "petrol" });
  const filled = buildTravelDefaults({ people: 5, dieselPrice: 1.65, cars: [van] });

  const { Story } = defineMeta({
    title: "Tour/TourTravelSection",
    component: TourTravelSection,
    args: {
      travel: buildTravelDefaults(),
      cars: [van, golf],
      settings: buildSettings({ bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 }),
      errors: {},
    },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Noch keine Autos für die Tour.")).toBeVisible();
    await expect(canvas.getByText("4")).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ travel: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bandbus")).toBeVisible();
    await expect(canvas.getByText("5")).toBeVisible();
    await expect(canvas.getByText("Diesel 1,65 €/l (angepasst)")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ travel: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Golf/ }));
    await expect(posted(canvasElement, "carIds")).toStrictEqual([van.id, golf.id]);
    await expect(canvas.getByRole("textbox", { name: "Diesel (€/l)" })).toHaveValue("1,65");
  }}
/>

<Story
  name="Invalid"
  args={{ editing: true, errors: { petrolPrice: "Zahl angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Zahl angeben")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ travel: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
