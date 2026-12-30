<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { fakeId } from "#lib/testing/ids.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import RehearsalSeriesEditFields from "./RehearsalSeriesEditFields.svelte";

  const seriesId = fakeId("rehearsalSeries");

  const de = getIntlayer("RehearsalSeriesEditFields", "de");
  const en = getIntlayer("RehearsalSeriesEditFields", "en");

  const series = { id: seriesId, weekday: "tue" as const, until: "2027-06-29" };
  const rehearsal = buildRehearsal({
    date: "2026-11-24",
    start: "19:00",
    end: "22:00",
    notes: "Neue Setlist",
    series,
  });

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalSeriesEditFields",
    component: RehearsalSeriesEditFields,
    args: { rehearsal, series, errors: {} },
  });

  function posted(canvasElement: HTMLElement, name: string) {
    return canvasElement.querySelector<HTMLInputElement>(`input[name=${name}]`)?.value;
  }
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.weekday.tue })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(posted(canvasElement, "weekday")).toBe("tue");
    await expect(posted(canvasElement, "from")).toBe("2026-11-24");
    await expect(canvas.getByLabelText(de.start)).toHaveValue("19:00");
    await expect(canvas.getByLabelText(de.until)).toHaveValue("29.06.2027");
    await expect(canvas.getByLabelText(de.place)).toHaveValue(rehearsal.place);
    await expect(canvas.getByLabelText(de.note)).toHaveValue("Neue Setlist");
    await expect(canvas.getByText(de.appliesFollowing)).toBeVisible();
    await expect(canvas.getByText(de.answersKept)).toBeVisible();
    await expect(canvas.queryByText(de.weekdayMoves)).toBeNull();
  }}
/>

<Story
  name="Endless"
  args={{ series: { ...series, until: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.until)).toHaveValue("");
  }}
/>

<Story
  name="MovingWeekday"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.weekday.thu }));
    await expect(posted(canvasElement, "weekday")).toBe("thu");
    await expect(canvas.getByText(de.weekdayMoves)).toBeVisible();
    await expect(canvas.queryByText(de.answersKept)).toBeNull();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { until: "Bitte ein Datum angeben", end: "Ende muss nach dem Beginn liegen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.until)).toHaveAccessibleDescription(
      /Bitte ein Datum angeben/u,
    );
    await expect(canvas.getByLabelText(de.end)).toHaveAccessibleDescription(
      "Ende muss nach dem Beginn liegen",
    );
  }}
/>

<Story
  name="DateOutOfRange"
  args={{ errors: { from: "Bitte ein Jahr von 1970 bis 2100 angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte ein Jahr von 1970 bis 2100 angeben")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.weekdayLabel })).toBeVisible();
    await expect(canvas.getByText(en.appliesFollowing)).toBeVisible();
  }}
/>
