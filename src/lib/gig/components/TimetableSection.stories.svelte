<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildTimetableEntry } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TimetableSection from "./TimetableSection.svelte";

  const mainSet = faker.lorem.words(2);
  const filled = [
    buildTimetableEntry({ kind: "getin", start: "16:00", fixed: true }),
    buildTimetableEntry({ kind: "show", start: "21:00", end: "22:15", label: mainSet }),
  ];

  const longNote = faker.lorem.words(14);
  const withLongNote = [
    buildTimetableEntry({ kind: "loadin", start: "15:00", end: "15:45", fixed: true }),
    buildTimetableEntry({ kind: "soundcheck", start: "16:00", end: "17:30", label: longNote }),
  ];

  const de = getIntlayer("TimetableSection", "de");
  const en = getIntlayer("TimetableSection", "en");
  const deSection = getIntlayer("Section", "de");
  const deListEditor = getIntlayer("ListEditor", "de");
  const { validation } = getIntlayer("messages", "de");

  const { Story } = defineMeta({
    title: "Gig/TimetableSection",
    component: TimetableSection,
    args: { timetable: [], errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ timetable: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("21:00–22:15")).toBeVisible();
    await expect(canvas.getByText(mainSet)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ timetable: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: deListEditor.moveUp })).toBeNull();
    const [getIn] = canvas.getAllByRole("button", { name: de.fixed });
    await expect(getIn).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: de.addRow }));
    const kinds = canvas.getAllByRole("combobox", { name: de.kind });
    const added = kinds.at(-1);
    if (added) await userEvent.selectOptions(added, "soundcheck");
    const starts = canvas.getAllByLabelText(de.start);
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
    errors: { entries: validation.invalidTime },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.invalidTime)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ timetable: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ timetable: filled }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.timetableKind.getin)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `Edit ${en.title}` }));
    await expect(canvas.getAllByRole("combobox", { name: en.kind })).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: en.addRow })).toBeVisible();
    await expect(canvas.getAllByRole("option", { name: en.timetableKind.doors })).toHaveLength(2);
  }}
/>

<Story
  name="NoteUnderTheKindOnAPhone"
  args={{ timetable: withLongNote }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    const kind = canvas.getByText(de.timetableKind.soundcheck).getBoundingClientRect();
    const note = canvas.getByText(longNote).getBoundingClientRect();
    await expect(note.top).toBeGreaterThanOrEqual(kind.bottom - 1);
    await expect(Math.round(note.left)).toBe(Math.round(kind.left));
    await expect(note.width).toBeGreaterThan(230);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
