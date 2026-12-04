<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { shownDate } from "#lib/testing/dom.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import RehearsalFields from "./RehearsalFields.svelte";

  const rehearsal = buildRehearsal();
  const weekend = buildRehearsal({
    date: "2026-11-13",
    endDate: "2026-11-15",
    start: "18:00",
    end: "16:00",
  });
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
    await expect(canvas.getByLabelText(de.date)).toHaveValue(shownDate(rehearsal.date));
    await expect(canvas.getByLabelText(de.end)).toHaveValue(rehearsal.end);
    await expect(canvas.getByLabelText(de.place)).toHaveValue(rehearsal.place);
  }}
/>

<Story
  name="Multi-day"
  args={{ multiDay: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.firstDay)).toBeRequired();
    await expect(canvas.getByLabelText(de.lastDay)).toBeRequired();
    await expect(canvas.queryByLabelText(de.date)).toBeNull();
  }}
/>

<Story
  name="Multi-day filled"
  args={{ rehearsal: weekend }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.firstDay)).toHaveValue(shownDate(weekend.date));
    await expect(canvas.getByLabelText(de.lastDay)).toHaveValue(shownDate(weekend.endDate));
    await expect(canvas.getByLabelText(de.end)).toHaveValue(weekend.end);
  }}
/>

<Story
  name="Multi-day invalid"
  args={{ multiDay: true, errors: { endDate: "Der letzte Tag muss nach dem ersten liegen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.lastDay)).toHaveAccessibleDescription(
      "Der letzte Tag muss nach dem ersten liegen",
    );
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
