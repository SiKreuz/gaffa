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
    await expect(canvas.getByLabelText(de.from)).toHaveValue("2026-11-14");
    await expect(canvas.getByLabelText(de.until)).toHaveValue("");
    await expect(weekdayInput(canvasElement)).toHaveValue("");
    await expect(canvas.queryByText(de.dateCount({ count: 0 }))).toBeNull();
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
    await expect(canvas.getByText(de.dateCount({ count: 3 }))).toBeVisible();
    await expect(canvas.getByText("Di. 24.11.2026")).toBeVisible();
  }}
/>

<Story
  name="TooMany"
  play={async ({ canvas, userEvent }) => {
    await fireEvent.input(canvas.getByLabelText(de.until), { target: { value: "2028-12-31" } });
    await userEvent.click(canvas.getByRole("button", { name: de.weekday.mon }));
    await expect(canvas.getByText(de.tooMany)).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { weekday: "Bitte einen Wochentag wählen", until: "Höchstens 53 Termine" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Wochentag wählen")).toBeVisible();
    await expect(canvas.getByLabelText(de.until)).toHaveAccessibleDescription(
      "Höchstens 53 Termine",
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
