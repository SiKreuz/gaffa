<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import {
    buildSetlistEntry,
    buildSetlistTransition,
    buildSong,
    buildTimetableEntry,
  } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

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
  const listEditor = getIntlayer("ListEditor", "de");

  const { Story } = defineMeta({
    title: "Song/SetlistSection",
    component: SetlistSection,
    args: { gigId: faker.string.uuid(), timetable, songs, setlist, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Opener")).toBeVisible();
    await expect(canvas.getByText("9:00")).toBeVisible();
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
    const [first] = canvas.getAllByRole("button", { name: listEditor.remove });
    if (first) await userEvent.click(first);
    await expect(posted(canvasElement, "entries")).toEqual([{ kind: "song", songId: closer.id }]);
    await expect(canvas.queryByText(de.overSlot)).toBeNull();
  }}
/>

<Story
  name="AddingTransition"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addTransition }));
    await userEvent.type(canvas.getByRole("textbox", { name: de.transition }), typed);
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
    await expect(canvas.getByRole("textbox", { name: de.transition })).toHaveValue(segue);
    const moveDown = canvas.getAllByRole("button", { name: listEditor.moveDown })[1];
    if (moveDown) await userEvent.click(moveDown);
    await expect(posted(canvasElement, "entries")).toEqual([
      { kind: "song", songId: opener.id },
      { kind: "song", songId: middle.id },
      { kind: "transition", text: segue },
      { kind: "song", songId: closer.id },
    ]);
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
    await expect(canvas.getByRole("button", { name: en.addTransition })).toBeVisible();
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
