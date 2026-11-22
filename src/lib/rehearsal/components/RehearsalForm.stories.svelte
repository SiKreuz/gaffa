<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import RehearsalForm from "./RehearsalForm.svelte";

  const de = getIntlayer("RehearsalForm", "de");
  const en = getIntlayer("RehearsalForm", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const sectionForm = getIntlayer("SectionForm", "de");
  const series = getIntlayer("RehearsalSeriesFields", "de");

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalForm",
    component: RehearsalForm,
    args: { today: "2026-11-14", errors: {}, onsaved: fn(), oncancel: fn() },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.newRehearsal })).toBeVisible();
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("");
    await expect(canvas.getByRole("button", { name: sectionForm.save })).toBeVisible();
  }}
/>

<Story
  name="Weekly"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const weekly = canvas.getByRole("button", { name: de.weekly });
    await userEvent.click(weekly);
    await expect(weekly).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("heading", { name: de.newSeries })).toBeVisible();
    await expect(canvas.getByRole("group", { name: series.weekdayLabel })).toBeVisible();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/createSeries");
  }}
/>

<Story
  name="Multi-day"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const multiDay = canvas.getByRole("button", { name: de.multiDay });
    await userEvent.click(multiDay);
    await expect(multiDay).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("heading", { name: de.newMultiDay })).toBeVisible();
    await expect(canvas.getByLabelText(fields.lastDay)).toBeRequired();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/create");
  }}
/>

<Story
  name="Cancelling"
  play={async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { end: "Ende muss nach dem Beginn liegen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Ende muss nach dem Beginn liegen")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.newRehearsal })).toBeVisible();
  }}
/>
