<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigChoice, buildTour } from "#lib/testing/financeFixtures.js";

  import { gigPlace } from "../finance";
  import EntryScopePicker from "./EntryScopePicker.svelte";

  const de = getIntlayer("EntryScopePicker", "de");
  const en = getIntlayer("EntryScopePicker", "en");

  const herbst = buildTour({ name: "Herbsttour 2026" });
  const kabelsalat = buildGigChoice();

  const hidden = (canvas: HTMLElement, name: string) =>
    canvas.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`)?.value;

  const { Story } = defineMeta({
    title: "Finance/EntryScopePicker",
    component: EntryScopePicker,
    args: {
      scopes: ["gig", "tour", "band"],
      gigs: [kabelsalat, buildGigChoice()],
      tours: [herbst, buildTour()],
      errors: {},
    },
  });
</script>

<Story
  name="Gig"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.scopes.gig })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", { name: de.gig })).toBeVisible();
    await expect(hidden(canvasElement, "scope")).toBe("gig");
  }}
/>

<Story
  name="SuggestsATour"
  args={{ suggested: { kind: "tour", tourId: herbst.id } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.scopes.tour })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(hidden(canvasElement, "scope")).toBe("tour");
    await expect(hidden(canvasElement, "tourId")).toBe(herbst.id);
  }}
/>

<Story
  name="SuggestsAGig"
  args={{ suggested: { kind: "gig", gigId: kabelsalat.id } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.scopes.gig })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(hidden(canvasElement, "scope")).toBe("gig");
    await expect(hidden(canvasElement, "gigId")).toBe(kabelsalat.id);
  }}
/>

<Story
  name="OverridesTheSuggestion"
  args={{ suggested: { kind: "tour", tourId: herbst.id } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.scopes.gig }));
    await userEvent.click(canvas.getByRole("button", { name: de.gig }));
    await userEvent.click(
      canvas.getByRole("option", { name: (name) => name.startsWith(gigPlace(kabelsalat)) }),
    );
    await expect(hidden(canvasElement, "scope")).toBe("gig");
    await expect(hidden(canvasElement, "gigId")).toBe(kabelsalat.id);
  }}
/>

<Story
  name="SuggestsNothing"
  args={{ suggested: null }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.scopes.gig })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(hidden(canvasElement, "gigId") ?? "").toBe("");
  }}
/>

<Story
  name="Tour"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.scopes.tour }));
    await userEvent.click(canvas.getByRole("button", { name: de.tour }));
    await userEvent.click(canvas.getByRole("option", { name: "Herbsttour 2026" }));
    await expect(hidden(canvasElement, "scope")).toBe("tour");
    await expect(hidden(canvasElement, "tourId")).toBe(herbst.id);
  }}
/>

<Story
  name="Band"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.scopes.band }));
    await expect(canvas.queryByRole("button", { name: de.gig })).toBeNull();
    await expect(hidden(canvasElement, "scope")).toBe("band");
  }}
/>

<Story
  name="WithoutBand"
  args={{ scopes: ["gig", "tour"] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.scopes.band })).toBeNull();
  }}
/>

<Story
  name="AsksForTheTour"
  args={{ errors: { tourId: "Bitte eine Tour wählen" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.scopes.tour }));
    await expect(canvas.getByText("Bitte eine Tour wählen")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.scopes.band })).toBeVisible();
  }}
/>
