<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildTimetableEntry } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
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

  const de = getIntlayer("SetlistSection", "de");
  const en = getIntlayer("SetlistSection", "en");
  const editor = getIntlayer("SetlistEditor", "de");
  const editorEn = getIntlayer("SetlistEditor", "en");
  const sectionForm = getIntlayer("SectionForm", "de");
  const guard = getIntlayer("UnsavedChangesGuard", "de");
  const section = getIntlayer("Section", "de");

  const { Story } = defineMeta({
    title: "Song/SetlistSection",
    component: SetlistSection,
    args: { gigId: fakeId("gig"), timetable, songs, setlist, sources: [], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, args }) => {
    await expect(canvas.getByText(String(de.songCount({ count: 2 })))).toBeVisible();
    await expect(canvas.getByText("9:00")).toBeVisible();
    await expect(canvas.getByText("8:00")).toBeVisible();
    await expect(canvas.getByText("+1:00")).toBeVisible();
    await expect(canvas.getByText(de.overSlot)).toBeInTheDocument();
    await expect(canvas.queryByText("Opener")).toBeNull();
    await expect(canvas.queryByRole("meter", { name: de.slot })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.open })).toHaveAttribute(
      "href",
      `/gigs/${args.gigId}/setlist`,
    );
  }}
/>

<Story
  name="WithinSlot"
  args={{ setlist: [buildSetlistEntry(opener)] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.songCount({ count: 1 })))).toBeVisible();
    await expect(canvas.getByText("4:00")).toBeVisible();
    await expect(canvas.queryByText(de.overSlot)).toBeNull();
  }}
/>

<Story
  name="WithoutSlot"
  args={{ timetable: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("9:00")).toBeVisible();
    await expect(canvas.queryByText("8:00")).toBeNull();
  }}
/>

<Story
  name="TransitionsAreNotCounted"
  args={{ setlist: withTransitions, songs: [...songs, middle] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.songCount({ count: 3 })))).toBeVisible();
    await expect(canvas.queryByText(segue)).toBeNull();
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
    await userEvent.click(await canvas.findByRole("button", { name: guard.discard }));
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
    await expect(canvas.getByText(String(de.songCount({ count: 0 })))).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
    await expect(canvas.getByRole("link", { name: de.open })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(en.songCount({ count: 2 })))).toBeVisible();
    await expect(canvas.getByText(en.overSlot)).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: en.open })).toBeVisible();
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
