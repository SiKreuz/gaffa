<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { buildRehearsalSeriesSummary } from "#lib/testing/rehearsalFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import SeriesAutoYesCard from "./SeriesAutoYesCard.svelte";

  const de = getIntlayer("SeriesAutoYesCard", "de");
  const en = getIntlayer("SeriesAutoYesCard", "en");

  const tuesdays = buildRehearsalSeriesSummary({
    weekday: "tue",
    start: "19:00",
    end: "22:00",
    autoYes: true,
  });
  const thursdays = buildRehearsalSeriesSummary({
    weekday: "thu",
    start: "18:30",
    end: "21:00",
    place: "",
  });

  const tuesdayName = de.switchFor({ series: `${de.every.tue} 19:00–22:00` });
  const thursdayName = de.switchFor({ series: `${de.every.thu} 18:30–21:00` });

  const { Story } = defineMeta({
    title: "Rehearsal/SeriesAutoYesCard",
    component: SeriesAutoYesCard,
    args: { series: [tuesdays, thursdays], errors: {} },
  });
</script>

<Story
  name="Series"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.description)).toBeVisible();
    await expect(canvas.getByText(tuesdays.place)).toBeVisible();
    await expect(canvas.getByRole("switch", { name: tuesdayName })).toBeChecked();
    await expect(canvas.getByRole("switch", { name: thursdayName })).not.toBeChecked();
  }}
/>

<Story
  name="Switching on"
  play={async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch", { name: thursdayName });

    await userEvent.click(toggle);

    await expect(toggle).toBeChecked();
    const form = toggle.closest("form");
    await expect(form).toHaveAttribute("action", "?/autoYes");
    await expect(new FormData(form ?? undefined).get("id")).toBe(thursdays.id);
  }}
/>

<Story
  name="Switching fails"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch", { name: thursdayName });

    await userEvent.click(toggle);

    await expect(toggle).not.toBeChecked();
  }}
/>

<Story
  name="Failed"
  args={{ errors: { _: "Probe nicht gefunden" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Probe nicht gefunden");
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: thursdayName })).toBeEnabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(
      canvas.getByRole("switch", { name: en.switchFor({ series: `${en.every.tue} 19:00–22:00` }) }),
    ).toBeChecked();
  }}
/>
