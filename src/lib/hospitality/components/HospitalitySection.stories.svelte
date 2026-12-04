<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigHospitality } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import HospitalitySection from "./HospitalitySection.svelte";

  const filled = buildGigHospitality({
    catering: true,
    buyout: 62.5,
    drinks: faker.lorem.words(3),
    hospitalityNotes: faker.lorem.sentence(),
  });

  const de = getIntlayer("HospitalitySection", "de");
  const en = getIntlayer("HospitalitySection", "en");
  const deSection = getIntlayer("Section", "de");
  const { validation } = getIntlayer("messages", "de");

  const { Story } = defineMeta({
    title: "Hospitality/HospitalitySection",
    component: HospitalitySection,
    args: { hospitality: filled, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.cateringOnSite)).toBeVisible();
    await expect(canvas.getByText(/^62,5\s€$/)).toBeVisible();
    await expect(canvas.getByText(filled.drinks)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: de.catering })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: de.buyout })).toHaveValue("62,5");
  }}
/>

<Story
  name="Invalid"
  args={{ editing: true, errors: { buyout: validation.invalidNumber } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.invalidNumber)).toBeVisible();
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
  args={{ hospitality: buildGigHospitality({ catering: false, buyout: 62.5 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.noCatering)).toBeVisible();
    await expect(canvas.getByText(/^€62\.5$/)).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.buyout })).toHaveValue("62.5");
  }}
/>

<Story
  name="MaxLengths"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    for (const [name, max] of [
      [de.drinks, 500],
      [de.notes, 5000],
    ] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>
