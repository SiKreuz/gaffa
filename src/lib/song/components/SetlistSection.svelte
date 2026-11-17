<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { Copy, ListMusic, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import {
    formatSongDuration,
    hasTransitions,
    overrun,
    setlistDuration,
    setlistLayout,
    slotOf,
    slotShare,
    songCount,
  } from "#lib/song/song.js";
  import type { SetlistInput } from "#lib/song/song.schema.js";
  import type { SetlistEntry, SetlistSource, Song } from "#lib/song/song.types.js";

  import SetlistEditor from "./SetlistEditor.svelte";

  type Slot = { kind: string; start: string; end: string };

  let {
    gigId,
    timetable,
    songs,
    setlist,
    sources = [],
    errors,
    editing = $bindable(false),
  }: {
    gigId: string;
    timetable: Slot[];
    songs: Song[];
    setlist: SetlistEntry[];
    sources?: SetlistSource[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  type Row = SetlistInput["entries"][number];

  const content = useIntlayer("SetlistSection");
  const format = useFormat();
  const pickerId = $props.id();

  let editor = $state<SetlistEditor>();
  let picked = $state("");
  let confirming = $state(false);
  const source = $derived(sources.find((candidate) => candidate.gigId === picked));

  const slot = $derived(slotOf({ timetable }));
  const withTransitions = $derived(hasTransitions(setlist));
  const layout = $derived(setlistLayout(setlist));
  const toRow = (entry: SetlistEntry): Row =>
    entry.kind === "song" ? { kind: "song", songId: entry.songId } : entry;

  function copySource() {
    confirming = false;
    if (source) {
      editor?.replace(source.entries.map(toRow));
    }
  }

  function requestCopy() {
    if (editor?.isEmpty()) {
      copySource();
    } else {
      confirming = true;
    }
  }
</script>

{#snippet gap(notes: string[])}
  <p class="flex h-7 items-center gap-3 overflow-hidden pl-9 text-xs text-muted italic">
    {#each notes as note, index (index)}<span class="truncate">{note}</span>{/each}
  </p>
{/snippet}

{#snippet totals(total: number)}
  {@const over = overrun(total, slot)}
  {@const share = slotShare(total, slot)}
  <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
    <span>{$content.total} <strong class="tabular-nums">{formatSongDuration(total)}</strong></span>
    {#if slot !== null}
      <span class="text-muted"
        >{$content.slot} <span class="tabular-nums">{formatSongDuration(slot)}</span></span
      >
    {/if}
    {#if over !== null}
      <span class="font-semibold text-danger">
        <span class="tabular-nums">+{formatSongDuration(over)}</span>
        {$content.overSlot}
      </span>
    {/if}
  </div>
  {#if slot !== null && share !== null}
    <div
      role="meter"
      aria-label={$content.slot}
      aria-valuemin={0}
      aria-valuemax={slot}
      aria-valuenow={Math.min(total, slot)}
      aria-valuetext="{formatSongDuration(total)} / {formatSongDuration(slot)}"
      class="h-1.5 overflow-hidden rounded-full bg-surface-2"
    >
      <div
        class={[
          "h-full rounded-full transition-[width] motion-reduce:transition-none",
          over === null ? "bg-accent" : "bg-danger",
        ]}
        style:width="{share * 100}%"
      ></div>
    </div>
  {/if}
{/snippet}

<Section
  id="setlist"
  title={$content.title}
  icon={ListMusic}
  action={songs.length > 0 ? "?/setlist" : undefined}
  bind:editing
>
  {#snippet summary()}
    {#if layout.opening.length > 0}{@render gap(layout.opening)}{/if}
    <ol class={["flex flex-col text-sm", !withTransitions && "gap-1.5"]}>
      {#each layout.songs as { number, song, after } (number)}
        <li class="flex flex-col">
          <div class="flex items-baseline gap-3">
            <span class="w-6 shrink-0 text-right text-muted tabular-nums">{number}.</span>
            <span class="flex-1">{song.title}</span>
            <span class="text-muted tabular-nums">{formatSongDuration(song.durationSec)}</span>
          </div>
          {#if withTransitions}{@render gap(after)}{/if}
        </li>
      {/each}
    </ol>
    <div class="mt-3 flex flex-col gap-2 border-t border-border pt-3">
      {@render totals(setlistDuration(setlist, songs))}
    </div>
    <Button href={resolve("/gigs/[id]/setlist", { id: gigId })} size="md" class="mt-3">
      <Printer />
      {$content.print}
    </Button>
  {/snippet}
  {#snippet form()}
    {#if songs.length === 0}
      <p class="text-sm text-muted">
        {$content.noSongs}
        <Link href={resolve("/songs")}>{$content.createSongs}</Link>
      </p>
    {:else}
      {#if sources.length > 0}
        <div class="flex flex-wrap items-center gap-2.5 rounded-xl bg-surface-2 p-3">
          <label for={pickerId} class="flex items-center gap-2 text-sm font-medium text-muted">
            <Copy class="size-4" />
            {$content.copyFrom}
          </label>
          <Select id={pickerId} class="min-w-52 flex-1" bind:value={picked}>
            <option value="" disabled>{$content.pickGig}</option>
            {#each sources as candidate (candidate.gigId)}
              <option value={candidate.gigId}>
                {format.date(candidate.date)} · {candidate.label} · {$content.songCount({
                  count: songCount(candidate.entries),
                })}
              </option>
            {/each}
          </Select>
          <Button size="md" disabled={source === undefined} onclick={requestCopy}>
            {$content.copy}
          </Button>
        </div>
        <Dialog bind:open={confirming} title={$content.replaceTitle.value}>
          <p class="text-sm text-muted">{$content.replaceText({ gig: source?.label ?? "" })}</p>
          {#snippet actions()}
            <Button onclick={() => (confirming = false)}>{$content.cancel}</Button>
            <Button variant="primary" onclick={copySource}>{$content.replace}</Button>
          {/snippet}
        </Dialog>
      {/if}
      <SetlistEditor bind:this={editor} name="entries" {songs} initial={setlist.map(toRow)}>
        {#snippet header(rows: Row[])}
          <div class="flex flex-col gap-2">{@render totals(setlistDuration(rows, songs))}</div>
        {/snippet}
      </SetlistEditor>
    {/if}
    {#if errors.entries}<Message tone="danger">{errors.entries}</Message>{/if}
  {/snippet}
</Section>
