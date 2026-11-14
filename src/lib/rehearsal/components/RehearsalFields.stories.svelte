<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import RehearsalFields from "./RehearsalFields.svelte";

  const rehearsal = buildRehearsal();
  const de = getIntlayer("RehearsalFields", "de");
  const en = getIntlayer("RehearsalFields", "en");

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalFields",
    component: RehearsalFields,
    args: { errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.date)).toHaveValue("");
    await expect(canvas.getByLabelText(de.start)).toBeRequired();
    await expect(canvas.getByLabelText(de.end)).toBeRequired();
    await expect(canvas.getByLabelText(de.place)).not.toBeRequired();
  }}
/>

<Story
  name="Filled"
  args={{ rehearsal }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.date)).toHaveValue(rehearsal.date);
    await expect(canvas.getByLabelText(de.end)).toHaveValue(rehearsal.end);
    await expect(canvas.getByLabelText(de.place)).toHaveValue(rehearsal.place);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { date: "Bitte ein Datum angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.date)).toHaveAccessibleDescription(
      "Bitte ein Datum angeben",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.start)).toBeVisible();
  }}
/>
