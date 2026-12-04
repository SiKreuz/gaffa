<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { hiddenValue } from "#lib/testing/dom.js";
  import { buildFestivalDetail } from "#lib/testing/festivalFixtures.js";
  import { buildVenue } from "#lib/testing/fixtures.js";

  import FestivalFields from "./FestivalFields.svelte";

  const venue = buildVenue();
  const festival = buildFestivalDetail({ venueId: venue.id, link: "https://waldrock.example" });

  const { Story } = defineMeta({
    title: "Festival/FestivalFields",
    component: FestivalFields,
    args: { venues: [venue] },
  });

  const de = getIntlayer("FestivalFields", "de");
  const en = getIntlayer("FestivalFields", "en");
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.startDate })).toHaveValue("");
  }}
/>

<Story
  name="Filled"
  args={{ festival }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(festival.name);
    await expect(hiddenValue(canvasElement, "startDate")).toBe(festival.startDate);
    await expect(hiddenValue(canvasElement, "endDate")).toBe(festival.endDate);
    await expect(canvas.getAllByText(venue.name)[0]).toBeVisible();
    await expect(canvasElement.querySelector("[name=venueId]")).toHaveValue(venue.id);
  }}
/>

<Story
  name="Invalid"
  args={{
    values: { name: "Waldrock", startDate: "2027-06-11", endDate: "2027-06-10" },
    errors: { endDate: "Der letzte Tag darf nicht vor dem ersten liegen" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Der letzte Tag darf nicht vor dem ersten liegen")).toBeVisible();
    await expect(canvas.getByLabelText(de.endDate)).toHaveValue("10.06.2027");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.startDate)).toBeVisible();
  }}
/>
