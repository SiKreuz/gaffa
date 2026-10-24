<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { asRole, gigDetail, song, timetableEntry } from "#lib/testing/fixtures.js";

  import SetlistSection from "./SetlistSection.svelte";

  const opener = song({ title: "Opener", durationSec: 240 });
  const closer = song({ title: "Closer", durationSec: 300 });
  const songs = [closer, opener];
  const gig = gigDetail({
    timetable: [timetableEntry({ kind: "show", start: "21:00", end: "21:08" })],
  });
  const setlist = [opener, closer].map(({ id, title, durationSec }) => ({
    songId: id,
    title,
    durationSec,
  }));

  const { Story } = defineMeta({
    title: "Gig/SetlistSection",
    component: SetlistSection,
    args: { gig, songs, setlist, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Opener")).toBeVisible();
    await expect(canvas.getByText("9:00")).toBeVisible();
    await expect(canvas.getByText("über dem Slot")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [first] = canvas.getAllByRole("button", { name: "Entfernen" });
    if (first) await userEvent.click(first);
    await expect(posted(canvasElement, "songs")).toEqual([{ songId: closer.id }]);
    await expect(canvas.queryByText("über dem Slot")).toBeNull();
  }}
/>

<Story
  name="NoSongs"
  args={{ songs: [], setlist: [], editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Songs anlegen" })).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
  }}
/>
