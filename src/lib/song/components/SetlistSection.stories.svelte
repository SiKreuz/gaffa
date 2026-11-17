<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildTimetableEntry } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import {
    buildSetlistEntry,
    buildSetlistSource,
    buildSetlistTransition,
    buildSong,
  } from "#lib/testing/songFixtures.js";

  import SetlistSection from "./SetlistSection.svelte";

  const opener = buildSong({ title: "Opener", durationSec: 240 });
  const closer = buildSong({ title: "Closer", durationSec: 300 });
  const songs = [closer, opener];
  const timetable = [buildTimetableEntry({ kind: "show", start: "21:00", end: "21:08" })];
  const setlist = [opener, closer].map((song) => buildSetlistEntry(song));
  const middle = buildSong({ title: "Middle" });
  const segue = "Drums play through";
  const withTransitions = [
    buildSetlistEntry(opener),
    buildSetlistTransition(segue),
    buildSetlistEntry(middle),
    buildSetlistEntry(closer),
  ];
  const typed = faker.lorem.words(3);
  const source = buildSetlistSource([
    buildSetlistEntry(closer),
    buildSetlistTransition(segue),
    buildSetlistEntry(opener),
  ]);
  const sources = [source];
  const copied = [
    { kind: "song", songId: closer.id },
    { kind: "transition", text: segue },
    { kind: "song", songId: opener.id },
  ];
  const original = [
    { kind: "song", songId: opener.id },
    { kind: "song", songId: closer.id },
  ];

  function gap(above: HTMLElement, below: HTMLElement): number {
    return below.getBoundingClientRect().top - above.getBoundingClientRect().top;
  }

  function titles(canvas: { getByText: (text: string) => HTMLElement }) {
    const [first, second, third] = ["Opener", "Middle", "Closer"].map((title) =>
      canvas.getByText(title),
    );
    if (!first || !second || !third) {
      throw new Error("Missing song title");
    }
    return { first, second, third };
  }

  const de = getIntlayer("SetlistSection", "de");
  const en = getIntlayer("SetlistSection", "en");
  const editor = getIntlayer("SetlistEditor", "de");
  const editorEn = getIntlayer("SetlistEditor", "en");
  const sectionForm = getIntlayer("SectionForm", "de");
  const section = getIntlayer("Section", "de");

  const { Story } = defineMeta({
    title: "Song/SetlistSection",
    component: SetlistSection,
    args: { gigId: faker.string.uuid(), timetable, songs, setlist, sources: [], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Opener")).toBeVisible();
    await expect(canvas.getByText("9:00")).toBeVisible();
    await expect(canvas.getByRole("meter", { name: de.slot })).toBeVisible();
    await expect(canvas.getByText(de.overSlot)).toBeVisible();
  }}
/>

<Story
  name="WithTransitions"
  args={{ setlist: withTransitions, songs: [...songs, middle] }}
  play={async ({ canvas }) => {
    const note = canvas.getByText(segue);
    await expect(note).toBeVisible();
    await expect(canvas.getByText("3.")).toBeVisible();
    const { first, second, third } = titles(canvas);
    await expect(gap(first, second)).toBeCloseTo(gap(second, third), 0);
    const noteBox = note.getBoundingClientRect();
    await expect(noteBox.top).toBeGreaterThanOrEqual(first.getBoundingClientRect().bottom);
    await expect(noteBox.bottom).toBeLessThanOrEqual(second.getBoundingClientRect().top);
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("meter", { name: de.slot })).toHaveAttribute(
      "aria-valuetext",
      "9:00 / 8:00",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: String(editor.remove({ title: opener.title })) }),
    );
    await expect(posted(canvasElement, "entries")).toEqual([{ kind: "song", songId: closer.id }]);
    await expect(canvas.queryByText(de.overSlot)).toBeNull();
  }}
/>

<Story
  name="EnterInSearch"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    const search = canvas.getByRole("searchbox", { name: editor.search });
    await userEvent.type(search, `${opener.title}{Enter}`);
    await expect(search).toBeVisible();
    await expect(canvas.getByRole("button", { name: sectionForm.save })).toBeVisible();
  }}
/>

<Story
  name="AddingTransition"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editor.addTransition }));
    await userEvent.type(canvas.getByRole("textbox", { name: editor.transition }), typed);
    await expect(posted(canvasElement, "entries")).toEqual([
      { kind: "song", songId: opener.id },
      { kind: "song", songId: closer.id },
      { kind: "transition", text: typed },
    ]);
  }}
/>

<Story
  name="MovingTransition"
  args={{ editing: true, setlist: withTransitions, songs: [...songs, middle] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("textbox", { name: editor.transition })).toHaveValue(segue);
    canvas
      .getByRole("button", { name: String(editor.move({ title: String(editor.transition) })) })
      .focus();
    await userEvent.keyboard(" {ArrowDown} ");
    await expect(posted(canvasElement, "entries")).toEqual([
      { kind: "song", songId: opener.id },
      { kind: "song", songId: middle.id },
      { kind: "transition", text: segue },
      { kind: "song", songId: closer.id },
    ]);
  }}
/>

<Story
  name="CopyFromGig"
  args={{ editing: true, setlist: [], sources }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const copy = canvas.getByRole("button", { name: de.copy });
    await expect(copy).toBeDisabled();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.copyFrom }),
      source.gigId,
    );
    await userEvent.click(copy);
    await expect(canvas.queryByRole("dialog")).toBeNull();
    await expect(posted(canvasElement, "entries")).toEqual(copied);
  }}
/>

<Story
  name="CopyConfirmsReplace"
  args={{ editing: true, sources }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.copyFrom }),
      source.gigId,
    );
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.cancel }),
    );
    await expect(posted(canvasElement, "entries")).toEqual(original);
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.replace }),
    );
    await expect(posted(canvasElement, "entries")).toEqual(copied);
  }}
/>

<Story
  name="CancelDiscardsCopy"
  args={{ editing: true, sources }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.copyFrom }),
      source.gigId,
    );
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.replace }),
    );
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await userEvent.click(canvas.getByRole("button", { name: /bearbeiten$/ }));
    await expect(posted(canvasElement, "entries")).toEqual(original);
  }}
/>

<Story
  name="NoSources"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("combobox", { name: de.copyFrom })).toBeNull();
  }}
/>

<Story
  name="NoSongs"
  args={{ songs: [], setlist: [], editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.createSongs })).toBeVisible();
  }}
/>

<Story
  name="NoSongsKeepsTransitions"
  args={{ songs: [], setlist: [buildSetlistTransition(segue)], editing: true }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: sectionForm.save })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: section.done }));
    await expect(canvas.getByText(segue)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.overSlot)).toBeVisible();
    await expect(canvas.getByText(en.total)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.print })).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: editorEn.addTransition })).toBeVisible();
  }}
/>

<Story
  name="EnglishCopy"
  globals={{ locale: "en" }}
  args={{ editing: true, sources }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: en.copyFrom })).toBeVisible();
    await expect(
      canvas.getByRole("option", { name: (name) => name.includes(source.label) }),
    ).toHaveTextContent("2 songs");
  }}
/>

<Story
  name="EnglishNoSongs"
  globals={{ locale: "en" }}
  args={{ songs: [], setlist: [], editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.noSongs)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.createSongs })).toBeVisible();
  }}
/>
