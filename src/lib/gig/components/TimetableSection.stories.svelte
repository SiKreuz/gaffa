<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildTimetableEntry } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TimetableSection from "./TimetableSection.svelte";

  const filled = [
    buildTimetableEntry({ kind: "getin", start: "16:00", fixed: true }),
    buildTimetableEntry({ kind: "show", start: "21:00", end: "22:15", label: "Hauptset" }),
  ];

  const { Story } = defineMeta({
    title: "Gig/TimetableSection",
    component: TimetableSection,
    args: { timetable: [], errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Noch keine Zeiten eingetragen.")).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ timetable: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("21:00–22:15")).toBeVisible();
    await expect(canvas.getByText("Hauptset")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ timetable: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [getIn] = canvas.getAllByRole("button", { name: "Verbindlich" });
    await expect(getIn).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Zeile hinzufügen" }));
    const kinds = canvas.getAllByRole("combobox", { name: "Art" });
    const added = kinds.at(-1);
    if (added) await userEvent.selectOptions(added, "soundcheck");
    const starts = canvas.getAllByLabelText("Beginn");
    const start = starts.at(-1);
    if (start) await userEvent.type(start, "1800");
    await expect(posted(canvasElement, "entries")).toMatchObject([
      { kind: "getin", start: "16:00", fixed: true },
      { kind: "show", start: "21:00", end: "22:15", fixed: false },
      { kind: "soundcheck", start: "18:00", fixed: false },
    ]);
  }}
/>

<Story
  name="Invalid"
  args={{
    timetable: filled,
    editing: true,
    errors: { entries: "Bitte gültige Uhrzeiten angeben" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte gültige Uhrzeiten angeben")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ timetable: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
