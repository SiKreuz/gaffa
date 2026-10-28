<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import {
    buildCar,
    buildGigDetail,
    buildGigTravel,
    buildSettings,
    buildVenue,
  } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TravelSection from "./TravelSection.svelte";

  const van = buildCar({ name: "Bandbus", consumption: 8, fuel: "diesel", seats: 3 });
  const settings = buildSettings({ bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 });
  const prices = { petrol: 1.8, diesel: 1.7 };
  const filled = buildGigDetail({
    venue: buildVenue(),
    travel: buildGigTravel({ distanceKm: 100, durationMin: 75, cars: [van] }),
  });
  const filledArgs = { travel: filled.travel, venue: filled.venue, leg: filled.tourLeg };

  const { Story } = defineMeta({
    title: "Travel/TravelSection",
    component: TravelSection,
    args: {
      travel: buildGigTravel(),
      venue: null,
      leg: null,
      cars: [van],
      settings,
      cost: null,
      people: 4,
      prices,
      errors: {},
    },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Noch keine Strecke.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeDisabled();
  }}
/>

<Story
  name="Filled"
  args={{ ...filledArgs, cost: 27.2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/100 km · 1 h 15 min/)).toBeVisible();
    await expect(canvas.getByText("nur 3 Sitzplätze")).toBeVisible();
    await expect(canvas.getByText(/^27,2\s€$/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeEnabled();
  }}
/>

<Story
  name="DecimalComma"
  args={{ ...filledArgs, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const distance = canvas.getByRole("textbox", { name: "Strecke (km, einfach)" });
    await userEvent.clear(distance);
    await userEvent.type(distance, "100,5");
    await userEvent.type(canvas.getByRole("textbox", { name: "Diesel (€/l)" }), "1,5");
    await expect(canvas.getByText(/^24,12\s€$/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Bandbus/ }));
    await expect(canvas.getByText(/^0\s€$/)).toBeVisible();
    const carIds = canvasElement.querySelector<HTMLInputElement>('input[name="carIds"]');
    await expect(carIds).toHaveValue("[]");
  }}
/>

<Story
  name="Unconfigured"
  args={{ cars: [], settings: { ...settings, homeAddress: "" }, editing: true }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "in den Einstellungen hinzufügen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="NoHomeAddress"
  args={{ settings: { ...settings, homeAddress: "" } }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "in den Einstellungen eintragen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="RouteError"
  args={{ ...filledArgs, errors: { _: "Route konnte nicht berechnet werden" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Route konnte nicht berechnet werden")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ ...filledArgs }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeDisabled();
  }}
/>
