<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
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

  const van = buildCar({ consumption: 8, fuel: "diesel", seats: 3 });
  const settings = buildSettings({ petrolPrice: 1.8, dieselPrice: 1.7 });
  const prices = { petrol: 1.8, diesel: 1.7 };
  const filled = buildGigDetail({
    venue: buildVenue(),
    travel: buildGigTravel({ distanceKm: 100, durationMin: 75, cars: [van] }),
  });
  const filledArgs = { travel: filled.travel, venue: filled.venue, leg: filled.tourLeg };
  const golf = buildCar({ consumption: 6, fuel: "petrol", seats: 5 });
  const tourTravel = buildTravelDefaults({ cars: [van] });
  const leg = buildTourLeg({ returnsHome: true, travel: tourTravel });
  const inherited = buildGigTravel({ distanceKm: 100, returnKm: 100, ...tourTravel });
  const tourArgs = { travel: inherited, venue: filled.venue, leg, cars: [van, golf] };

  const de = getIntlayer("TravelSection", "de");
  const en = getIntlayer("TravelSection", "en");
  const deForm = getIntlayer("TravelForm", "de");
  const enForm = getIntlayer("TravelForm", "en");
  const deSection = getIntlayer("Section", "de");
  const deFacts = getIntlayer("TravelDefaultsFacts", "de");
  const enFacts = getIntlayer("TravelDefaultsFacts", "en");
  const deFields = getIntlayer("TravelDefaultsFields", "de");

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
    await expect(canvas.getByText(de.waitingForVenue)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /route/i })).toBeNull();
  }}
/>

<Story
  name="Filled"
  args={{ ...filledArgs, cost: 27.2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/100 km · 1 h 15 min/)).toBeVisible();
    await expect(canvas.getByText(deFacts.onlySeats({ seats: 3 }))).toBeVisible();
    await expect(canvas.getByText(/^27,2\s€$/)).toBeVisible();
  }}
/>

<Story
  name="ElectricOnly"
  args={{
    ...filledArgs,
    travel: buildGigTravel({
      distanceKm: 100,
      cars: [buildCar({ fuel: "electric", electricityPrice: null })],
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deFacts.cars)).toBeVisible();
    await expect(canvas.queryByText(deFacts.fuelPrice)).toBeNull();
  }}
/>

<Story
  name="DecimalComma"
  args={{ ...filledArgs, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const distance = canvas.getByRole("textbox", { name: deForm.distance });
    await userEvent.clear(distance);
    await userEvent.type(distance, "100,5");
    await userEvent.type(canvas.getByRole("textbox", { name: deFields.dieselPrice }), "1,5");
    await expect(canvas.getByText(/^24,12\s€$/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: (name) => name.includes(van.name) }));
    await expect(canvas.getByText(/^0\s€$/)).toBeVisible();
    const carIds = canvasElement.querySelector<HTMLInputElement>('input[name="carIds"]');
    await expect(carIds).toHaveValue("[]");
  }}
/>

<Story
  name="Unconfigured"
  args={{ cars: [], settings: { ...settings, homeAddress: "" }, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: deFields.addCars })).toBeVisible();
  }}
/>

<Story
  name="NoHomeAddress"
  args={{ settings: { ...settings, homeAddress: "" } }}
  parameters={asRole("admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.enterInSettings })).toBeVisible();
  }}
/>

<Story
  name="NoHomeAddressWithoutAdmin"
  args={{ settings: { ...settings, homeAddress: "" } }}
  parameters={asRole("logistics")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: de.enterInSettings })).toBeNull();
    await expect(canvas.getByText(de.askAdmin, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="NotRoutedYet"
  args={{ ...filledArgs, travel: buildGigTravel() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noRoute)).toBeVisible();
  }}
/>

<Story
  name="RouteProblem"
  args={{ ...filledArgs, travel: buildGigTravel({ routeError: "venueAddressNotFound" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.routeProblem.venueAddressNotFound)).toBeVisible();
    await expect(canvas.queryByText(de.noRoute)).toBeNull();
  }}
/>

<Story
  name="ReturnMissing"
  args={{
    ...filledArgs,
    leg: buildTourLeg({ returnsHome: true }),
    travel: buildGigTravel({ distanceKm: 100, durationMin: 75, routeError: "homeNotFound" }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.returnMissing)).toBeVisible();
    await expect(canvas.getByText(de.routeProblem.homeNotFound)).toBeVisible();
  }}
/>

<Story
  name="EnglishRouteProblem"
  globals={{ locale: "en" }}
  args={{ ...filledArgs, travel: buildGigTravel({ routeError: "routeServiceUnavailable" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.routeProblem.routeServiceUnavailable)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ ...filledArgs }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="InheritedFromTour"
  args={{ ...tourArgs, cost: 32 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText((text) => text.includes(de.inheritedBefore))).toBeVisible();
    await expect(canvas.getByRole("link", { name: leg.tour.name })).toBeVisible();
    await expect(canvas.getAllByText(van.name).at(0)).toBeVisible();
  }}
/>

<Story
  name="OverrideForGig"
  args={{ ...tourArgs, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const ownTravel = () =>
      canvasElement.querySelector<HTMLInputElement>('input[name="ownTravel"]');
    await expect(
      canvas.queryByRole("button", { name: (name) => name.includes(golf.name) }),
    ).toBeNull();
    await expect(ownTravel()).toHaveValue("");
    await expect(canvas.getByText(/^27,2\s€$/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: deForm.override }));
    await expect(ownTravel()).toHaveValue("on");
    await userEvent.click(canvas.getByRole("button", { name: (name) => name.includes(golf.name) }));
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
    await expect(
      canvas.getByRole("button", { name: (name) => name.includes(golf.name) }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: deForm.revert }));
    await expect(
      canvas.queryByRole("button", { name: (name) => name.includes(golf.name) }),
    ).toBeNull();
    await expect(
      canvasElement.querySelector<HTMLInputElement>('input[name="ownTravel"]'),
    ).toHaveValue("");
    await expect(canvas.getByText(van.name)).toBeVisible();
  }}
/>

<Story
  name="EditingWarnsAboutSeats"
  args={{ ...filledArgs, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deFields.scarceSeats({ seats: 3, people: 4 }))).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: getIntlayer("navigation", "de").more }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ ...filledArgs, cost: 27.2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(/^100 km · 1 h 15 min$/)).toBeVisible();
    await expect(canvas.getByText(en.oneWay)).toBeVisible();
    await expect(canvas.getByText(enFacts.onlySeats({ seats: 3 }))).toBeVisible();
    await expect(canvas.getByText("Diesel 1.7 €/l")).toBeVisible();
    await expect(canvas.getByText(/^€27\.2$/)).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  args={{ ...tourArgs, editing: true }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(enForm.fromTour({ tour: leg.tour.name }))).toBeVisible();
    await expect(canvas.getByText(enForm.thereAndHome)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: enForm.override }));
    await expect(canvas.getByText(enForm.own)).toBeVisible();
    const distance = canvas.getByRole("textbox", { name: enForm.legDistance });
    await expect(distance).toHaveValue("100");
    await userEvent.clear(distance);
    await userEvent.type(distance, "100.5");
    await expect(canvas.getByText(/^€27\.27$/)).toBeVisible();
  }}
/>

<Story
  name="MissingHomeShownOnce"
  args={{
    ...filledArgs,
    travel: buildGigTravel({ routeError: "noHome" }),
    settings: { ...settings, homeAddress: "" },
  }}
  parameters={asRole("admin")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.routeProblem.noHome)).toBeNull();
    await expect(canvas.getByText(de.noHomeAddress, { exact: false })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.enterInSettings })).toBeVisible();
  }}
/>
