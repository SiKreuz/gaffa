<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fireEvent } from "storybook/test";

  import RehearsalSeriesFields from "./RehearsalSeriesFields.svelte";

  const de = getIntlayer("RehearsalSeriesFields", "de");
  const en = getIntlayer("RehearsalSeriesFields", "en");

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalSeriesFields",
    component: RehearsalSeriesFields,
    args: { today: "2026-11-14", errors: {} },
  });

  function weekdayInput(canvasElement: HTMLElement) {
    return canvasElement.querySelector<HTMLInputElement>("input[name=weekday]");
  }
</script>

<Story
  name="Empty"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByLabelText(de.from)).toHaveValue("14.11.2026");
    await expect(canvas.getByLabelText(de.until)).toHaveValue("");
    await expect(canvas.getByLabelText(de.until)).toHaveAccessibleDescription(de.untilHint);
    await expect(weekdayInput(canvasElement)).toHaveValue("");
    await expect(canvas.queryByText(de.horizonNote)).toBeNull();
  }}
/>

<Story
  name="Picking"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await fireEvent.input(canvas.getByLabelText(de.until), { target: { value: "2026-12-01" } });
    const tuesday = canvas.getByRole("button", { name: de.weekday.tue });
    await userEvent.click(tuesday);
    await expect(tuesday).toHaveAttribute("aria-pressed", "true");
    await expect(weekdayInput(canvasElement)).toHaveValue("tue");
    await expect(
      canvas.getByText(
        de.boundedSummary({
          every: de.every.tue,
          from: "Di. 17.11.2026",
          until: "Di. 01.12.2026",
        }),
      ),
    ).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.queryByText(de.more)).toBeNull();
  }}
/>

<Story
  name="Endless"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.weekday.tue }));
    await expect(
      canvas.getByText(de.endlessSummary({ every: de.every.tue, from: "Di. 17.11.2026" })),
    ).toBeVisible();
    await expect(canvas.getByText("Di. 22.12.2026")).toBeVisible();
    await expect(canvas.queryByText("Di. 29.12.2026")).toBeNull();
    await expect(canvas.getByText(de.more)).toBeVisible();
    await expect(canvas.getByText(de.horizonNote)).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { weekday: "Bitte einen Wochentag wählen", until: "Bitte ein Datum angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Wochentag wählen")).toBeVisible();
    await expect(canvas.getByLabelText(de.until)).toHaveAccessibleDescription(
      /Bitte ein Datum angeben/u,
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.weekdayLabel })).toBeVisible();
  }}
/>
