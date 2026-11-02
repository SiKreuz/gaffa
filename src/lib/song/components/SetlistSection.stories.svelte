<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildSetlistEntry, buildSong, buildTimetableEntry } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import SetlistSection from "./SetlistSection.svelte";

  const opener = buildSong({ title: "Opener", durationSec: 240 });
  const closer = buildSong({ title: "Closer", durationSec: 300 });
  const songs = [closer, opener];
  const timetable = [buildTimetableEntry({ kind: "show", start: "21:00", end: "21:08" })];
  const setlist = [opener, closer].map((song) => buildSetlistEntry(song));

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
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [first] = canvas.getAllByRole("button", { name: listEditor.remove });
    if (first) await userEvent.click(first);
    await expect(posted(canvasElement, "songs")).toEqual([{ songId: closer.id }]);
    await expect(canvas.queryByText(de.overSlot)).toBeNull();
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
  name="EnglishNoSongs"
  globals={{ locale: "en" }}
  args={{ songs: [], setlist: [], editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.noSongs)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.createSongs })).toBeVisible();
  }}
/>
