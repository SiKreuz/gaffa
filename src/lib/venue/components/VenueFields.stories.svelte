<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildVenue } from "#lib/testing/fixtures.js";

  import VenueFields from "./VenueFields.svelte";

  const venue = buildVenue();

  const { Story } = defineMeta({ title: "Venue/VenueFields", component: VenueFields });

  const de = getIntlayer("VenueFields", "de");
  const en = getIntlayer("VenueFields", "en");
  const notANumber = faker.lorem.word();
  const { validation } = getIntlayer("messages", "de");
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
  args={{ values: { capacity: notANumber }, errors: { capacity: validation.invalidNumber } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.capacity })).toHaveValue(notANumber);
    await expect(canvas.getByText(validation.invalidNumber)).toBeVisible();
  }}
/>

<Story
  name="InvalidWebsite"
  args={{ values: { website: "ftp://venue" }, errors: { website: validation.invalidLink } }}
  play={async ({ canvas }) => {
    const website = canvas.getByRole("textbox", { name: de.website });
    await expect(website).toHaveValue("ftp://venue");
    await expect(website).toHaveAccessibleDescription(validation.invalidLink);
  }}
/>

<Story
  name="English"
  args={{ venue }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.postalCode })).toHaveValue(
      venue.postalCode,
    );
    await expect(canvas.getByRole("textbox", { name: en.city })).toHaveValue(venue.city);
    await expect(canvas.getByRole("textbox", { name: en.address })).toHaveValue(venue.address);
    await expect(canvas.getByRole("textbox", { name: en.stage })).toHaveAttribute(
      "placeholder",
      en.stagePlaceholder,
    );
  }}
/>

<Story
  name="MaxLengths"
  play={async ({ canvas }) => {
    for (const [name, max] of [
      [de.address, 500],
      [de.postalCode, 20],
      [de.city, 200],
      [de.stage, 500],
      [de.loadIn, 2000],
      [de.notes, 5000],
    ] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>
