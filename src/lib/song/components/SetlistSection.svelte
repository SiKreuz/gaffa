<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import { ListMusic, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";
  import { formatSongDuration, overrun, setlistDuration, slotOf } from "#lib/song/song.js";
  import type { SetlistEntry, Song } from "#lib/song/song.types.js";

  type Slot = { kind: string; start: string; end: string };

  let {
    gigId,
    timetable,
    songs,
    setlist,
    errors,
    editing = $bindable(false),
  }: {
    gigId: string;
    timetable: Slot[];
    songs: Song[];
    setlist: SetlistEntry[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  type Row = { songId: string };

  const content = useIntlayer("SetlistSection");

  const slot = $derived(slotOf({ timetable }));
  const durations = $derived(new Map(songs.map((song) => [song.id, song.durationSec])));
  const blank = (): Row => ({ songId: songs[0]?.id ?? "" });
</script>

{#snippet totals(total: number)}
  {@const over = overrun(total, slot)}
  <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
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
{/snippet}

<Section id="setlist" title={$content.title} icon={ListMusic} action="?/setlist" bind:editing>
  {#snippet summary()}
    <ol class="flex flex-col gap-1.5 text-sm">
      {#each setlist as entry, index (index)}
        <li class="flex items-baseline gap-3">
          <span class="w-6 shrink-0 text-right text-muted tabular-nums">{index + 1}.</span>
          <span class="flex-1">{entry.title}</span>
          <span class="text-muted tabular-nums">{formatSongDuration(entry.durationSec)}</span>
        </li>
      {/each}
    </ol>
    <div class="mt-3">{@render totals(setlistDuration(setlist, songs))}</div>
    <Button href={resolve("/gigs/[id]/setlist", { id: gigId })} size="md" class="mt-3">
      <Printer />
      {$content.print}
    </Button>
  {/snippet}
  {#snippet form()}
    {#if songs.length === 0}
      <p class="text-sm text-muted">
        {$content.noSongs}
        <a href={resolve("/songs")} class="text-accent underline underline-offset-2"
          >{$content.createSongs}</a
        >
      </p>
    {:else}
      <ListEditor
        name="songs"
        initial={setlist.map(({ songId }) => ({ songId }))}
        {blank}
        addLabel={$content.addSong.value}
      >
        {#snippet row(item: Row)}
          <div class="flex items-center gap-3">
            <Select class="min-w-0 flex-1" bind:value={item.songId} aria-label={$content.song}>
              {#each songs as song (song.id)}
                <option value={song.id}>{song.title}</option>
              {/each}
            </Select>
            <span class="w-12 shrink-0 text-right text-sm text-muted tabular-nums">
              {formatSongDuration(durations.get(item.songId) ?? 0)}
            </span>
          </div>
        {/snippet}
        {#snippet footer(rows: Row[])}
          {@render totals(setlistDuration(rows, songs))}
        {/snippet}
      </ListEditor>
    {/if}
    {#if errors.songs}<Message tone="danger">{errors.songs}</Message>{/if}
  {/snippet}
</Section>
