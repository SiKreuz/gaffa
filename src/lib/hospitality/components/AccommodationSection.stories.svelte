<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigAccommodation } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import AccommodationSection from "./AccommodationSection.svelte";

  const name = faker.company.name();
  const address = `${faker.location.streetAddress()}, ${faker.location.city()}`;
  const filled = buildGigAccommodation({
    accommodationType: "guesthouse",
    accommodationName: name,
    accommodationAddress: address,
    beds: 5,
    checkIn: "14:00",
    breakfast: true,
    accommodationPaid: true,
  });

  const de = getIntlayer("AccommodationSection", "de");
  const en = getIntlayer("AccommodationSection", "en");
  const deSection = getIntlayer("Section", "de");
  const { validation } = getIntlayer("messages", "de");

  const { Story } = defineMeta({
    title: "Hospitality/AccommodationSection",
    component: AccommodationSection,
    args: { accommodation: filled, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(name)).toBeVisible();
    await expect(canvas.getByRole("link", { name: address })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(address)),
    );
    await expect(canvas.getByText(`${de.withBreakfast} · ${de.promoterPays}`)).toBeVisible();
  }}
/>

<Story
  name="EditingNew"
  args={{ accommodation: buildGigAccommodation(), editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: de.type })).toHaveValue("");
    await expect(
      canvas.getByRole("option", { name: de.accommodationType.none }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: de.beds })).toHaveValue("");
  }}
/>

<Story
  name="InvalidLink"
  args={{ editing: true, errors: { accommodationLink: validation.invalidLink } }}
  play={async ({ canvas }) => {
    const link = canvas.getByRole("textbox", { name: de.linkOrBooking });
    await expect(link).toHaveAttribute("aria-invalid", "true");
    await expect(link).toHaveAccessibleDescription(validation.invalidLink);
  }}
/>

<Story
  name="NotNeeded"
  args={{ accommodation: buildGigAccommodation({ accommodationType: "none" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.accommodationType.none)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.accommodationType.guesthouse)).toBeVisible();
    await expect(canvas.getByText(`${en.withBreakfast} · ${en.promoterPays}`)).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: en.type })).toHaveValue("guesthouse");
    await expect(canvas.getByRole("option", { name: en.notSet })).toBeInTheDocument();
    await expect(canvas.getByRole("checkbox", { name: en.breakfastIncluded })).toBeChecked();
  }}
/>
