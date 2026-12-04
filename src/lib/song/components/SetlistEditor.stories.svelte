<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor } from "storybook/test";

  import type { Song } from "#lib/song/song.types.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildSong } from "#lib/testing/songFixtures.js";

  import SetlistEditor from "./SetlistEditor.svelte";

  const songs = faker.helpers
    .uniqueArray(faker.music.songName, 4)
    .map((title) => buildSong({ title }));

  function songAt(index: number): Song {
    const song = songs[index];
    if (!song) {
      throw new Error("Missing song");
    }
    return song;
  }

  const [opener, middle, closer, spare] = [songAt(0), songAt(1), songAt(2), songAt(3)];
  const segue = faker.lorem.words(3);
  const initial = [
    { kind: "song", songId: opener.id },
    { kind: "transition", text: segue },
    { kind: "song", songId: middle.id },
    { kind: "song", songId: closer.id },
  ] as const;
  const typed = faker.lorem.words(2);

  const de = getIntlayer("SetlistEditor", "de");
  const en = getIntlayer("SetlistEditor", "en");
  const moveLabel = (title: string) => String(de.move({ title }));
  const dragLabel = (title: string) => String(de.drag({ title }));
  const addLabel = (title: string) => String(de.add({ title }));
  const removeLabel = (title: string) => String(de.remove({ title }));

  const { Story } = defineMeta({
    title: "Song/SetlistEditor",
    component: SetlistEditor,
    args: { name: "entries", songs, initial: [...initial] },
  });

  type Point = { x: number; y: number };

  function centre(element: HTMLElement): Point {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  function pointer(type: string, at: Point): PointerEvent {
    return new PointerEvent(type, {
      bubbles: true,
      button: 0,
      clientX: at.x,
      clientY: at.y,
      isPrimary: true,
      pointerId: 1,
    });
  }

  function dragTo(handle: HTMLElement, target: Point) {
    handle.dispatchEvent(pointer("pointerdown", centre(handle)));
    globalThis.dispatchEvent(pointer("pointermove", target));
    globalThis.dispatchEvent(pointer("pointerup", target));
  }

  function rowOf(element: HTMLElement): HTMLElement {
    const row = element.closest("li");
    if (!row) {
      throw new Error("No row");
    }
    return row;
  }
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: moveLabel(opener.title) })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.transition })).toHaveValue(segue);
    await expect(canvas.getByText("3.")).toBeVisible();
    await expect(canvas.getByText(de.hint)).toBeVisible();
    await expect(posted(canvasElement, "entries")).toEqual(initial);
  }}
/>

<Story
  name="DragToReorder"
  play={async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: moveLabel(opener.title) });
    const last = rowOf(canvas.getByRole("button", { name: moveLabel(closer.title) }));
    dragTo(handle, { x: centre(last).x, y: last.getBoundingClientRect().bottom - 2 });
    await waitFor(() =>
      expect(posted(canvasElement, "entries")).toEqual([
        { kind: "transition", text: segue },
        { kind: "song", songId: middle.id },
        { kind: "song", songId: closer.id },
        { kind: "song", songId: opener.id },
      ]),
    );
  }}
/>

<Story
  name="DragInPlaceKeepsOrder"
  play={async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: moveLabel(middle.title) });
    dragTo(handle, centre(handle));
    await waitFor(() => expect(posted(canvasElement, "entries")).toEqual(initial));
  }}
/>

<Story
  name="DragFromRepertoire"
  play={async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: dragLabel(spare.title) });
    const first = rowOf(canvas.getByRole("button", { name: moveLabel(opener.title) }));
    dragTo(handle, { x: centre(first).x, y: first.getBoundingClientRect().top + 2 });
    await waitFor(() =>
      expect(posted(canvasElement, "entries")).toEqual([
        { kind: "song", songId: spare.id },
        ...initial,
      ]),
    );
  }}
/>

<Story
  name="DropOutsideIgnoresRepertoire"
  play={async ({ canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: dragLabel(spare.title) });
    dragTo(handle, { x: 1, y: globalThis.innerHeight - 1 });
    await waitFor(() => expect(posted(canvasElement, "entries")).toEqual(initial));
  }}
/>

<Story
  name="KeyboardReorder"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const handle = canvas.getByRole("button", { name: moveLabel(opener.title) });
    handle.focus();
    await userEvent.keyboard(" ");
    await expect(handle).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText(de.keyboardHint)).toBeVisible();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(handle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(handle).toHaveAttribute("aria-pressed", "false");
    await expect(canvas.getByRole("status")).toHaveTextContent(
      String(de.dropped({ title: opener.title, position: "3", count: "4" })),
    );
    await expect(posted(canvasElement, "entries")).toEqual([
      { kind: "transition", text: segue },
      { kind: "song", songId: middle.id },
      { kind: "song", songId: opener.id },
      { kind: "song", songId: closer.id },
    ]);
  }}
/>

<Story
  name="KeyboardCancel"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const handle = canvas.getByRole("button", { name: moveLabel(closer.title) });
    handle.focus();
    await userEvent.keyboard(" {ArrowUp}{ArrowUp}{Escape}");
    await expect(handle).toHaveAttribute("aria-pressed", "false");
    await expect(posted(canvasElement, "entries")).toEqual(initial);
  }}
/>

<Story
  name="AddFromRepertoire"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getAllByText(de.inSet)).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: addLabel(spare.title) }));
    await expect(canvas.getAllByText(de.inSet)).toHaveLength(4);
    await expect(posted(canvasElement, "entries")).toEqual([
      ...initial,
      { kind: "song", songId: spare.id },
    ]);
  }}
/>

<Story
  name="SearchRepertoire"
  play={async ({ canvas, userEvent }) => {
    const search = canvas.getByRole("searchbox", { name: de.search });
    await userEvent.type(search, spare.title.toUpperCase());
    await expect(canvas.getByRole("button", { name: addLabel(spare.title) })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: addLabel(opener.title) })).toBeNull();
    await userEvent.type(search, "§§§");
    await expect(canvas.getByText(de.noMatch)).toBeVisible();
  }}
/>

<Story
  name="ChangeSong"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [first] = canvas.getAllByRole("combobox", { name: de.song });
    if (first) await userEvent.selectOptions(first, spare.id);
    await expect(posted(canvasElement, "entries")).toEqual([
      { kind: "song", songId: spare.id },
      ...initial.slice(1),
    ]);
  }}
/>

<Story
  name="Remove"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: removeLabel(opener.title) }));
    await expect(posted(canvasElement, "entries")).toEqual(initial.slice(1));
    await expect(canvas.getByRole("status")).toHaveTextContent(
      String(de.removed({ title: opener.title })),
    );
  }}
/>

<Story
  name="AddTransition"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addTransition }));
    const [, added] = canvas.getAllByRole("textbox", { name: de.transition });
    if (added) await userEvent.type(added, typed);
    await expect(posted(canvasElement, "entries")).toEqual([
      ...initial,
      { kind: "transition", text: typed },
    ]);
  }}
/>

<Story
  name="Empty"
  args={{ initial: [] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await expect(canvas.queryByText(de.inSet)).toBeNull();
    const handle = canvas.getByRole("button", { name: dragLabel(middle.title) });
    dragTo(handle, centre(canvas.getByText(de.empty)));
    await waitFor(() =>
      expect(posted(canvasElement, "entries")).toEqual([{ kind: "song", songId: middle.id }]),
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.repertoire })).toBeVisible();
    await expect(canvas.getByText(en.hint)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addTransition })).toBeVisible();
  }}
/>
