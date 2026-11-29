<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { Check, CornerDownRight, GripVertical, ListMusic, Plus, X } from "@lucide/svelte";
  import { tick, untrack } from "svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { SongId } from "#lib/ids.js";
  import {
    edgeScroll,
    insertAt,
    landsInPlace,
    moveTo,
    moveToIndex,
    slotAt,
    stepTarget,
    within,
  } from "#lib/reorder.js";
  import { formatSongDuration, songIdsIn, songNumbers, songsMatching } from "#lib/song/song.js";
  import type { SetlistInput } from "#lib/song/song.schema.js";
  import type { Song } from "#lib/song/song.types.js";

  type Row = SetlistInput["entries"][number];
  type Source = { kind: "row"; index: number } | { kind: "song"; songId: SongId };
  type Drag = { source: Source; title: string; x: number; y: number; slot: number | null };

  let {
    name,
    songs,
    initial,
    header,
  }: {
    name: string;
    songs: Song[];
    initial: Row[];
    header?: Snippet<[Row[]]>;
  } = $props();

  const content = useIntlayer("SetlistEditor");
  const headingId = $props.id();

  let rows = $state(untrack(() => initial.map((row) => ({ ...row }))));
  let query = $state("");
  let drag = $state<Drag | null>(null);
  let lifted = $state<{ index: number; origin: number } | null>(null);
  let announcement = $state("");
  let list = $state<HTMLOListElement>();
  let dropzone = $state<HTMLElement>();

  const songById = $derived(new Map(songs.map((song) => [song.id, song])));
  const numbers = $derived(songNumbers(rows));
  const used = $derived(songIdsIn(rows));
  const matches = $derived(songsMatching(songs, query));
  const dropLine = $derived(visibleSlot(drag));

  export function isEmpty(): boolean {
    return rows.length === 0;
  }

  export function replace(items: readonly Row[]) {
    rows = items.map((item) => ({ ...item }));
    lifted = null;
  }

  function titleOf(row: Row): string {
    return row.kind === "song"
      ? (songById.get(row.songId)?.title ?? "")
      : String($content.transition);
  }

  function visibleSlot(current: Drag | null): number | null {
    if (current === null || current.slot === null) {
      return null;
    }
    const { source, slot } = current;
    return source.kind === "row" && landsInPlace(source.index, slot) ? null : slot;
  }

  function slotFor(point: { x: number; y: number }, source: Source): number | null {
    if (rows.length === 0) {
      return dropzone && within(dropzone.getBoundingClientRect(), point, 16) ? 0 : null;
    }
    if (!list || (source.kind === "song" && !within(list.getBoundingClientRect(), point, 24))) {
      return null;
    }
    const midpoints = Array.from(list.querySelectorAll(":scope > li"), (item) => {
      const box = item.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    return slotAt(midpoints, point.y);
  }

  function start(event: PointerEvent, source: Source, title: string) {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    lifted = null;
    drag = { source, title, x: event.clientX, y: event.clientY, slot: null };
  }

  function follow(event: PointerEvent) {
    if (drag) {
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.slot = slotFor(drag, drag.source);
    }
  }

  function drop() {
    const slot = visibleSlot(drag);
    const source = drag?.source;
    drag = null;
    if (slot === null || source === undefined) {
      return;
    }
    if (source.kind === "row") {
      const row = rows[source.index];
      rows = moveTo(rows, source.index, slot);
      if (row) {
        say($content.dropped, row, slot > source.index ? slot : slot + 1);
      }
    } else {
      const row: Row = { kind: "song", songId: source.songId };
      rows = insertAt(rows, slot, row);
      announcement = String($content.added({ title: titleOf(row) }));
    }
  }

  type Announcement = (values: { title: string; position: string; count: string }) => unknown;

  function say(message: Announcement, row: Row, position: number) {
    announcement = String(
      message({ title: titleOf(row), position: String(position), count: String(rows.length) }),
    );
  }

  async function focusGrip(index: number) {
    await tick();
    list?.querySelectorAll<HTMLElement>("[data-grip]")[index]?.focus();
  }

  function toggleLift(row: Row, index: number) {
    if (lifted?.index === index) {
      lifted = null;
      say($content.dropped, row, index + 1);
    } else {
      lifted = { index, origin: index };
      say($content.lifted, row, index + 1);
    }
  }

  async function onkey(event: KeyboardEvent, index: number) {
    const row = rows[index];
    if (row === undefined) {
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggleLift(row, index);
      return;
    }
    if (lifted?.index !== index) {
      return;
    }
    const target = stepTarget(event.key, { index, origin: lifted.origin, length: rows.length });
    if (target === null) {
      return;
    }
    event.preventDefault();
    rows = moveToIndex(rows, index, target);
    if (event.key === "Escape") {
      lifted = null;
      announcement = String(
        $content.cancelled({ title: titleOf(row), position: String(target + 1) }),
      );
    } else {
      lifted = { index: target, origin: lifted.origin };
      say($content.moved, row, target + 1);
    }
    await focusGrip(target);
  }

  function leave(event: FocusEvent) {
    if (event.relatedTarget !== null) {
      lifted = null;
    }
  }

  function remove(index: number) {
    const row = rows[index];
    rows = rows.filter((_, position) => position !== index);
    lifted = null;
    if (row) {
      announcement = String($content.removed({ title: titleOf(row) }));
    }
  }

  function add(song: Song) {
    rows = [...rows, { kind: "song", songId: song.id }];
    announcement = String($content.added({ title: song.title }));
  }

  function keepFormOpen(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  function isDragged(index: number): boolean {
    return drag?.source.kind === "row" && drag.source.index === index;
  }

  $effect(() => {
    if (drag === null) {
      return;
    }
    let frame = requestAnimationFrame(function scroll() {
      const step = drag ? edgeScroll(drag.y, globalThis.innerHeight) : 0;
      if (drag && step !== 0) {
        globalThis.scrollBy(0, step);
        drag.slot = slotFor(drag, drag.source);
      }
      frame = requestAnimationFrame(scroll);
    });
    return () => cancelAnimationFrame(frame);
  });
</script>

<svelte:window onpointermove={follow} onpointerup={drop} onpointercancel={() => (drag = null)} />

{#snippet line(position: "top" | "bottom")}
  <span
    aria-hidden="true"
    class={[
      "pointer-events-none absolute inset-x-0 h-0.5 rounded-full bg-accent",
      position === "top" ? "-top-1" : "-bottom-1",
    ]}
  ></span>
{/snippet}

<input type="hidden" {name} value={JSON.stringify(rows)} />

<div class="flex flex-wrap items-start gap-5">
  <div class="flex min-w-0 flex-[999_1_22rem] flex-col gap-3">
    {@render header?.(rows)}
    {#if rows.length > 0}
      <ol bind:this={list} class="flex flex-col gap-1.5">
        {#each rows as row, index (row)}
          <li class="relative">
            {#if dropLine === index}{@render line("top")}{/if}
            <div
              class={[
                "flex items-center gap-1 rounded-lg border bg-surface py-1 pr-1 pl-0.5 transition-colors motion-reduce:transition-none",
                row.kind === "transition" ? "ml-10 border-dashed border-border" : "border-border",
                isDragged(index) && "border-dashed border-accent bg-accent-soft opacity-50",
                lifted?.index === index && "border-accent bg-accent-soft ring-3 ring-accent/25",
              ]}
            >
              <IconButton
                grab
                data-grip
                label={$content.move({ title: titleOf(row) })}
                aria-pressed={lifted?.index === index}
                onpointerdown={(event: PointerEvent) =>
                  start(event, { kind: "row", index }, titleOf(row))}
                onkeydown={(event: KeyboardEvent) => onkey(event, index)}
                onblur={leave}
              >
                <GripVertical />
              </IconButton>
              {#if row.kind === "song"}
                <span class="w-6 shrink-0 text-right text-sm text-muted tabular-nums">
                  {numbers[index]}.
                </span>
                <Select
                  size="sm"
                  class="min-w-0 flex-1"
                  bind:value={row.songId}
                  aria-label={$content.song}
                >
                  {#each songs as song (song.id)}
                    <option value={song.id}>{song.title}</option>
                  {/each}
                </Select>
                <span class="w-11 shrink-0 text-right text-sm text-muted tabular-nums">
                  {formatSongDuration(songById.get(row.songId)?.durationSec ?? 0)}
                </span>
              {:else}
                <CornerDownRight class="size-4 shrink-0 text-muted" />
                <Input
                  size="sm"
                  class="min-w-0 flex-1"
                  bind:value={row.text}
                  placeholder={$content.transitionPlaceholder}
                  aria-label={$content.transition}
                />
              {/if}
              <IconButton
                tone="danger"
                label={$content.remove({ title: titleOf(row) })}
                onclick={() => remove(index)}
              >
                <X />
              </IconButton>
            </div>
            {#if dropLine === rows.length && index === rows.length - 1}{@render line("bottom")}{/if}
          </li>
        {/each}
      </ol>
    {:else}
      <div
        bind:this={dropzone}
        class={[
          "flex flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm",
          drag?.source.kind === "song"
            ? "border-accent bg-accent-soft text-accent"
            : "border-border text-muted",
        ]}
      >
        <ListMusic class="size-5" />
        <p class="font-semibold text-text">{$content.empty}</p>
        <p>{$content.emptyHint}</p>
      </div>
    {/if}
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Button size="md" onclick={() => (rows = [...rows, { kind: "transition", text: "" }])}>
        <Plus />
        {$content.addTransition}
      </Button>
      <p class="text-xs text-muted">{lifted ? $content.keyboardHint : $content.hint}</p>
    </div>
    <p role="status" class="sr-only">{announcement}</p>
  </div>

  <aside
    aria-labelledby={headingId}
    class="flex min-w-0 flex-[1_1_18rem] flex-col gap-2.5 rounded-xl bg-surface-2 p-3"
  >
    <h3 id={headingId} class="text-sm font-semibold">{$content.repertoire}</h3>
    <Input
      type="search"
      size="sm"
      bind:value={query}
      aria-label={$content.search}
      placeholder={$content.searchPlaceholder}
      onkeydown={keepFormOpen}
    />
    {#if matches.length > 0}
      <ul class="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
        {#each matches as song (song.id)}
          <li class="flex items-center gap-1 rounded-lg pr-0.5 hover:bg-surface">
            <IconButton
              grab
              tabindex={-1}
              label={$content.drag({ title: song.title })}
              onpointerdown={(event: PointerEvent) =>
                start(event, { kind: "song", songId: song.id }, song.title)}
            >
              <GripVertical />
            </IconButton>
            <span class={["min-w-0 flex-1 truncate text-sm", used.has(song.id) && "text-muted"]}>
              {song.title}
            </span>
            {#if used.has(song.id)}
              <Check class="size-4 shrink-0 text-accent" />
              <span class="sr-only">{$content.inSet}</span>
            {/if}
            <span class="w-10 shrink-0 text-right text-sm text-muted tabular-nums">
              {formatSongDuration(song.durationSec)}
            </span>
            <IconButton label={$content.add({ title: song.title })} onclick={() => add(song)}>
              <Plus />
            </IconButton>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="text-sm text-muted">{$content.noMatch}</p>
    {/if}
  </aside>
</div>

{#if drag}
  <div
    aria-hidden="true"
    class="pointer-events-none fixed z-50 flex max-w-64 items-center gap-2 rounded-lg border border-accent bg-surface px-3 py-2 text-sm font-medium shadow-lg"
    style:left={`${drag.x + 12}px`}
    style:top={`${drag.y - 18}px`}
  >
    <GripVertical class="size-4 shrink-0 text-accent" />
    <span class="truncate">{drag.title}</span>
  </div>
{/if}
