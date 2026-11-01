<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import {
    buildCar,
    buildGigDetail,
    buildGigTravel,
    buildSettings,
    buildTravelDefaults,
    buildVenue,
  } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import { buildTourLeg } from "#lib/testing/tourFixtures.js";

  import TravelSection from "./TravelSection.svelte";

  const van = buildCar({ name: "Bandbus", consumption: 8, fuel: "diesel", seats: 3 });
  const settings = buildSettings({ petrolPrice: 1.8, dieselPrice: 1.7 });
  const prices = { petrol: 1.8, diesel: 1.7 };
  const filled = buildGigDetail({
    venue: buildVenue(),
    travel: buildGigTravel({ distanceKm: 100, durationMin: 75, cars: [van] }),
  });
  const filledArgs = { travel: filled.travel, venue: filled.venue, leg: filled.tourLeg };
  const golf = buildCar({ name: "Golf", consumption: 6, fuel: "petrol", seats: 5 });
  const tourTravel = buildTravelDefaults({ cars: [van] });
  const leg = buildTourLeg({ returnsHome: true, travel: tourTravel });
  const inherited = buildGigTravel({ distanceKm: 100, returnKm: 100, ...tourTravel });
  const tourArgs = { travel: inherited, venue: filled.venue, leg, cars: [van, golf] };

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

<Story
  name="InheritedFromTour"
  args={{ ...tourArgs, cost: 32 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/Von Tour/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: leg.tour.name })).toBeVisible();
    await expect(canvas.getByText("Bandbus")).toBeVisible();
  }}
/>

<Story
  name="OverrideForGig"
  args={{ ...tourArgs, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const ownTravel = () =>
      canvasElement.querySelector<HTMLInputElement>('input[name="ownTravel"]');
    await expect(canvas.queryByRole("button", { name: /Golf/ })).toBeNull();
    await expect(ownTravel()).toHaveValue("");
    await expect(canvas.getByText(/^27,2\s€$/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Für diesen Gig anpassen" }));
    await expect(ownTravel()).toHaveValue("on");
    await userEvent.click(canvas.getByRole("button", { name: /Golf/ }));
    await expect(posted(canvasElement, "carIds")).toStrictEqual([van.id, golf.id]);
    await expect(canvas.getByText(/^48,8\s€$/)).toBeVisible();
  }}
/>

<Story
  name="RevertToTour"
  args={{
    ...tourArgs,
    travel: buildGigTravel({ distanceKm: 100, returnKm: 100, cars: [golf], ownTravel: true }),
    editing: true,
  }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: /Golf/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Wieder von Tour übernehmen" }));
    await expect(canvas.queryByRole("button", { name: /Golf/ })).toBeNull();
    await expect(
      canvasElement.querySelector<HTMLInputElement>('input[name="ownTravel"]'),
    ).toHaveValue("");
    await expect(canvas.getByText("Bandbus")).toBeVisible();
  }}
/>

<Story
  name="EditingWarnsAboutSeats"
  args={{ ...filledArgs, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nur 3 Sitzplätze für 4 Personen.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Mehr" })).toBeNull();
  }}
/>
