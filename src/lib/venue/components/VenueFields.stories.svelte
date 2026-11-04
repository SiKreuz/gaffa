<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildVenue } from "#lib/testing/fixtures.js";

  import VenueFields from "./VenueFields.svelte";

  const venue = buildVenue();

  const { Story } = defineMeta({ title: "Venue/VenueFields", component: VenueFields });

  const de = getIntlayer("VenueFields", "de");
  const en = getIntlayer("VenueFields", "en");
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("");
  }}
/>

<Story
  name="Filled"
  args={{ venue }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(venue.name);
    await expect(canvas.getByRole("textbox", { name: de.capacity })).toHaveValue(
      String(venue.capacity),
    );
  }}
/>

<Story
  name="Invalid"
  args={{ values: { capacity: "viele" }, errors: { capacity: "Bitte eine Zahl angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.capacity })).toHaveValue("viele");
    await expect(canvas.getByText("Bitte eine Zahl angeben")).toBeVisible();
  }}
/>

<Story
  name="InvalidWebsite"
  args={{ values: { website: "ftp://venue" }, errors: { website: "Ungültiger Link" } }}
  play={async ({ canvas }) => {
    const website = canvas.getByRole("textbox", { name: de.website });
    await expect(website).toHaveValue("ftp://venue");
    await expect(website).toHaveAccessibleDescription("Ungültiger Link");
  }}
/>

<Story
  name="English"
  args={{ venue }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.city })).toHaveValue(venue.city);
    await expect(canvas.getByRole("textbox", { name: en.address })).toHaveValue(venue.address);
    await expect(canvas.getByRole("textbox", { name: en.stage })).toHaveAttribute(
      "placeholder",
      en.stagePlaceholder,
    );
  }}
/>
