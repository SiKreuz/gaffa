<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
  import { buildVenue } from "#lib/testing/fixtures.js";

  import VenueFields from "./VenueFields.svelte";

  const venue = buildVenue();
  const found = buildPickedAddress({ name: venue.name });

  const { Story } = defineMeta({
    title: "Venue/VenueFields",
    component: VenueFields,
    args: { search: fn(() => Promise.resolve([found])) },
  });

  function posted(canvasElement: HTMLElement, name: string): string | undefined {
    return canvasElement.querySelector<HTMLInputElement>(`input[name=${name}]`)?.value;
  }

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
    await expect(canvas.getByRole("button", { name: de.address })).toHaveTextContent(venue.address);
  }}
/>

<Story
  name="Picks an address"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.address }));
    await userEvent.keyboard(venue.name);
    await userEvent.click(
      await canvas.findByRole("option", { name: new RegExp(RegExp.escape(venue.name), "u") }),
    );

    await expect(posted(canvasElement, "address")).toBe(found.street);
    await expect(posted(canvasElement, "postalCode")).toBe(found.postalCode);
    await expect(posted(canvasElement, "city")).toBe(found.city);
    await expect(posted(canvasElement, "lat")).toBe(String(found.lat));
    await expect(posted(canvasElement, "lon")).toBe(String(found.lon));
  }}
/>

<Story
  name="Address not picked"
  args={{
    values: { address: venue.address, postalCode: "", city: "", lat: "", lon: "" },
    errors: { address: validation.addressNotPicked },
  }}
  play={async ({ canvas }) => {
    const address = canvas.getByRole("button", { name: de.address });
    await expect(address).toHaveTextContent(venue.address);
    await expect(address).toHaveAccessibleDescription(new RegExp(validation.addressNotPicked, "u"));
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
    await expect(canvas.getByRole("button", { name: en.address })).toHaveTextContent(venue.address);
    await expect(canvas.getByRole("textbox", { name: en.stage })).toHaveAttribute(
      "placeholder",
      en.stagePlaceholder,
    );
  }}
/>

<Story
  name="Notes read by sound engineers"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.notes })).toHaveAccessibleDescription(
      de.notesHint,
    );
  }}
/>

<Story
  name="MaxLengths"
  play={async ({ canvas }) => {
    for (const [name, max] of [
      [de.stage, 500],
      [de.loadIn, 2000],
      [de.notes, 5000],
    ] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>
