<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigHospitality } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import HospitalitySection from "./HospitalitySection.svelte";

  const filled = buildGigHospitality({
    catering: true,
    buyout: 62.5,
    drinks: "5 Bons p. P.",
    hospitalityNotes: "Eine Person vegan",
  });

  const de = getIntlayer("HospitalitySection", "de");
  const en = getIntlayer("HospitalitySection", "en");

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
    await expect(canvas.getByText("5 Bons p. P.")).toBeVisible();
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
  args={{ editing: true, errors: { buyout: "Bitte eine Zahl angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte eine Zahl angeben")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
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
