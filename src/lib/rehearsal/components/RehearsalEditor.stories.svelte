<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { submittedActions } from "#lib/testing/dom.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import RehearsalEditor from "./RehearsalEditor.svelte";

  const seriesId = fakeId("rehearsalSeries");

  const de = getIntlayer("RehearsalEditor", "de");
  const en = getIntlayer("RehearsalEditor", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const sectionForm = getIntlayer("SectionForm", "de");
  const seriesFields = getIntlayer("RehearsalSeriesEditFields", "de");
  const seriesDelete = getIntlayer("SeriesDeleteButton", "de");

  const rehearsal = buildRehearsal({ date: "2026-11-17", start: "19:00", end: "22:00" });
  const inSeries = {
    ...rehearsal,
    series: { id: seriesId, weekday: "tue" as const, until: null },
  };

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalEditor",
    component: RehearsalEditor,
    args: { rehearsal, errors: {}, ondone: fn() },
  });

  function form(canvasElement: HTMLElement) {
    return canvasElement.querySelector("form");
  }
</script>

<Story
  name="Single"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("group", { name: de.scope })).toBeNull();
    await expect(canvas.queryByText(de.onlyThisNote)).toBeNull();
    await expect(form(canvasElement)).toHaveAttribute("action", "?/update");
  }}
/>

<Story
  name="SeriesOnlyThis"
  args={{ rehearsal: inSeries }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("group", { name: de.scope })).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.onlyThis })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("17.11.2026");
    await expect(canvas.getByText(de.onlyThisNote)).toBeVisible();
    await expect(form(canvasElement)).toHaveAttribute("action", "?/update");
    await expect(canvas.getByRole("button", { name: sectionForm.save })).toBeVisible();
  }}
/>

<Story
  name="SeriesFollowing"
  args={{ rehearsal: inSeries }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.following }));
    await expect(canvas.getByRole("button", { name: de.following })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.queryByLabelText(fields.date)).toBeNull();
    await expect(canvas.getByRole("group", { name: seriesFields.weekdayLabel })).toBeVisible();
    await expect(form(canvasElement)).toHaveAttribute("action", "?/updateSeries");
    await expect(canvas.getByRole("button", { name: de.saveSeries })).toBeVisible();
  }}
/>

<Story
  name="SeriesDeleting"
  args={{ rehearsal: inSeries }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = within(canvas.getByRole("dialog", { name: seriesDelete.title }));
    await expect(dialog.getByRole("radio", { name: seriesDelete.following })).toBeVisible();
  }}
/>

<Story
  name="Saved"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.save }));
    await expect(args.ondone).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="EnterSaves"
  play={async ({ canvas, canvasElement }) => {
    const actions = submittedActions(canvasElement);
    await browserUserEvent.click(canvas.getByLabelText(fields.place));
    await browserUserEvent.keyboard("{Enter}");
    await expect(actions).toStrictEqual(["?/update"]);
  }}
/>

<Story
  name="SeriesEnterSaves"
  args={{ rehearsal: inSeries }}
  play={async ({ canvas, canvasElement }) => {
    const actions = submittedActions(canvasElement);
    await browserUserEvent.click(canvas.getByLabelText(fields.place));
    await browserUserEvent.keyboard("{Enter}");
    await expect(actions).toStrictEqual(["?/update"]);
  }}
/>

<Story
  name="English"
  args={{ rehearsal: inSeries }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.scope })).toBeVisible();
  }}
/>
