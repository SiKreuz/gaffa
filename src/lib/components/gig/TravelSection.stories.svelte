<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { asRole, car, gigDetail, venue } from "#lib/testing/fixtures.js";

  import TravelSection from "./TravelSection.svelte";

  const van = car({ name: "Bandbus", consumption: 8, fuel: "diesel", seats: 3 });
  const settings = { homeAddress: "Proberaum 1", bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 };
  const prices = { benzin: 1.8, diesel: 1.7 };
  const filled = gigDetail({
    venue: venue(),
    distanceKm: 100,
    durationMin: 75,
    cars: [{ ...van, createdAt: new Date() }],
  });

  const { Story } = defineMeta({
    title: "Gig/TravelSection",
    component: TravelSection,
    args: { gig: gigDetail(), cars: [van], settings, travel: null, people: 4, prices, errors: {} },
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
  args={{ gig: filled, travel: 27.2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/100 km · 1 h 15 min/)).toBeVisible();
    await expect(canvas.getByText("nur 3 Sitzplätze")).toBeVisible();
    await expect(canvas.getByText(/^27,2\s€$/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeEnabled();
  }}
/>

<Story
  name="DecimalComma"
  args={{ gig: filled, editing: true }}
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
  args={{ gig: filled, routeError: "Route konnte nicht berechnet werden" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Route konnte nicht berechnet werden")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ gig: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Route berechnen" })).toBeDisabled();
  }}
/>
