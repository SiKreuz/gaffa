<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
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

  const { Story } = defineMeta({
    title: "Hospitality/HospitalitySection",
    component: HospitalitySection,
    args: { hospitality: filled, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Catering vor Ort")).toBeVisible();
    await expect(canvas.getByText(/^62,5\s€$/)).toBeVisible();
    await expect(canvas.getByText("5 Bons p. P.")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "Catering / Essen vor Ort" })).toBeChecked();
    await expect(canvas.getByRole("textbox", { name: "Essensgeld / Buyout (€)" })).toHaveValue(
      "62,5",
    );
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
