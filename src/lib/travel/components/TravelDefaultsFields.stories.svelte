<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildCar, buildSettings, buildTravelDefaults } from "#lib/testing/fixtures.js";

  import TravelDefaultsFields from "./TravelDefaultsFields.svelte";

  const van = buildCar({ name: "Bandbus", seats: 3 });
  const golf = buildCar({ name: "Golf", seats: null });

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
    await expect(canvas.getByRole("button", { name: /Bandbus/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: /Golf/ }));
    await expect(posted(canvasElement, "carIds")).toStrictEqual([van.id, golf.id]);
    await expect(canvas.queryByRole("button", { name: "Mehr" })).toBeNull();
    await expect(canvas.getByText("Nur 3 Sitzplätze für 5 Personen.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Diesel (€/l)" })).toHaveAttribute(
      "placeholder",
      "1,7",
    );
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { dieselPrice: "Zahl angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Zahl angeben")).toBeVisible();
  }}
/>

<Story
  name="NoCars"
  args={{ cars: [], defaults: buildTravelDefaults() }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "in den Einstellungen hinzufügen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="Tour"
  args={{ people: null, defaults: buildTravelDefaults({ cars: [van] }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(/Sitzplätze für/u)).toBeNull();
  }}
/>
