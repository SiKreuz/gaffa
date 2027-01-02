<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCar, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import CrewTravelSection from "./CrewTravelSection.svelte";

  const de = getIntlayer("CrewTravelSection", "de");
  const en = getIntlayer("CrewTravelSection", "en");

  const van = buildCar({ name: "Bandbus" });
  const golf = buildCar({ name: "Golf" });
  const venue = buildVenue();
  const travel = {
    distanceKm: 380,
    durationMin: 250,
    returnKm: null,
    returnMin: null,
    cars: [van, golf],
    passengers: [],
  };
  const failure = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Travel/CrewTravelSection",
    component: CrewTravelSection,
    args: { travel, venue, errors: {} },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Route"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(/380 km/)).toBeVisible();
    await expect(canvas.getByText("Bandbus")).toBeVisible();
    await expect(canvas.getByText("Golf")).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.openInMaps })).toBeVisible();
    await expect(canvas.queryByText(/€/)).toBeNull();
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>

<Story
  name="WithDriveHome"
  args={{ travel: { ...travel, returnKm: 120, returnMin: 80 } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(new RegExp(`120 km.*${de.returnTrip}`))).toBeVisible();
  }}
/>

<Story
  name="WithCost"
  args={{ cost: 142.5, roundTrip: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.travelCost)).toBeVisible();
    await expect(canvas.getByText(/^142,50\s€$/u)).toBeVisible();
    await expect(canvas.getByText(de.roundTrip)).toBeVisible();
  }}
/>

<Story
  name="WithCostOfATourLeg"
  args={{ cost: 142.5 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/142,5/u)).toBeVisible();
    await expect(canvas.queryByText(de.roundTrip)).toBeNull();
  }}
/>

<Story
  name="Failed"
  args={{ errors: { _: failure } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(failure)).toBeVisible();
  }}
/>

<Story
  name="NoRoute"
  args={{ travel: { ...travel, distanceKm: null, durationMin: null, cars: [] }, venue: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noRoute)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: de.openInMaps })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.oneWay)).toBeVisible();
  }}
/>
