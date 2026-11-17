<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { Music, Pencil, Plus, Trash2 } from "@lucide/svelte";
  import { tick } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { formatSongDuration, repertoireDuration, repertoireMatching } from "../song";
  import type { Song } from "../song.types";

  type SongForm = Partial<FormFailure> & { success?: boolean };

  let { songs, form }: { songs: Song[]; form: SongForm | null | undefined } = $props();

  const content = useIntlayer("SongTable");
  const newSong = "new";

  let query = $state("");
  let editing = $derived(form?.success ? null : (form?.section ?? null));
  const visible = $derived(repertoireMatching(songs, query));
  const summary = $derived(
    `${$content.songCount({ count: songs.length })} · ${$content.totalDuration({
      duration: formatSongDuration(repertoireDuration(songs)),
    })}`,
  );

  const openers = new Map<string, HTMLElement>();

  async function finishEditing(section: string) {
    editing = null;
    await tick();
    openers.get(section)?.focus();
  }

  function opens(section: string) {
    return (button: HTMLElement) => {
      openers.set(section, button);
      return () => {
        if (openers.get(section) === button) {
          openers.delete(section);
        }
      };
    };
  }

  function focusFirstField(editor: HTMLElement) {
    editor.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
  }
</script>

{#snippet songFields(song: Song | undefined, errors: Record<string, string>)}
  <div class="grid gap-3 sm:grid-cols-[1fr_8rem]">
    <Field label={$content.title} error={errors.title}>
      <Input name="title" value={song?.title ?? ""} required />
    </Field>
    <Field label={$content.durationInput} error={errors.duration}>
      <Input
        name="duration"
        class="tabular-nums"
        inputmode="decimal"
        value={song ? formatSongDuration(song.durationSec) : ""}
        placeholder="3:45"
        required
      />
    </Field>
  </div>
  <Field label={$content.note} error={errors.notes}>
    <Input name="notes" value={song?.notes ?? ""} />
  </Field>
{/snippet}

<Card as="section" id="songs" class="overflow-hidden">
  <CardHeader
    title={$content.repertoire}
    icon={Music}
    description={songs.length > 0 ? summary : undefined}
    divider={false}
  >
    {#snippet actions()}
      {#if allowed("edit")}
        <Button size="md" onclick={() => (editing = newSong)} {@attach opens(newSong)}>
          <Plus />{$content.addSong}
        </Button>
      {/if}
    {/snippet}
  </CardHeader>

  {#if songs.length === 0}
    {#if editing !== newSong}
      <p class="px-5 pb-5 text-sm text-muted sm:px-6">{$content.noSongs}</p>
    {/if}
  {:else}
    <div class="px-5 pb-3 sm:px-6">
      <Input
        type="search"
        size="sm"
        class="w-full sm:max-w-xs"
        aria-label={$content.search}
        placeholder={$content.searchPlaceholder}
        bind:value={query}
      />
    </div>
    <table class="w-full table-fixed text-sm">
      <thead class="border-y border-border bg-surface-2 text-left text-xs text-muted uppercase">
        <tr>
          <th scope="col" class="py-2 pr-4 pl-5 font-semibold tracking-wide sm:pl-6">
            {$content.title}
          </th>
          <th scope="col" class="hidden py-2 pr-4 font-semibold tracking-wide sm:table-cell">
            {$content.note}
          </th>
          <th scope="col" class="w-16 py-2 pr-2 text-right font-semibold tracking-wide">
            {$content.duration}
          </th>
          <th scope="col" class="w-14 pr-3 sm:pr-4">
            <span class="sr-only">{$content.actions}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {#each visible as song (song.id)}
          {#if editing === song.id}
            <tr class="border-t border-border bg-accent-soft">
              <td colspan="4" class="px-5 py-4 sm:px-6">
                <div {@attach focusFirstField}>
                  <SectionForm
                    action="?/update"
                    onsaved={() => finishEditing(song.id)}
                    oncancel={() => finishEditing(song.id)}
                  >
                    <input type="hidden" name="id" value={song.id} />
                    {@render songFields(song, sectionErrors(form, song.id))}
                    {#snippet extra()}
                      <div class="mr-auto">
                        <ConfirmButton
                          message={$content.confirmDelete({ title: song.title })}
                          label={$content.delete}
                          formaction="?/delete"
                        >
                          <Trash2 class="size-4" />
                        </ConfirmButton>
                      </div>
                    {/snippet}
                  </SectionForm>
                </div>
              </td>
            </tr>
          {:else}
            <tr class="group border-t border-border hover:bg-surface-2">
              <td class="py-2.5 pr-4 pl-5 sm:pl-6">
                <span class="font-medium">{song.title}</span>
                {#if song.notes}
                  <span class="block truncate text-xs text-muted sm:hidden">{song.notes}</span>
                {/if}
              </td>
              <td class="hidden truncate py-2.5 pr-4 text-muted sm:table-cell">{song.notes}</td>
              <td class="py-2.5 pr-2 text-right tabular-nums">
                {formatSongDuration(song.durationSec)}
              </td>
              <td class="py-1 pr-3 text-right sm:pr-4">
                {#if allowed("edit")}
                  <IconButton
                    class="pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
                    label={$content.editSong({ title: song.title })}
                    onclick={() => (editing = song.id)}
                    {@attach opens(song.id)}
                  >
                    <Pencil />
                  </IconButton>
                {/if}
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
    {#if visible.length === 0}
      <p class="border-t border-border px-5 py-4 text-sm text-muted sm:px-6">
        {$content.noMatches({ query: query.trim() })}
      </p>
    {/if}
  {/if}

  {#if editing === newSong}
    <div class="border-t border-border bg-accent-soft px-5 py-4 sm:px-6" {@attach focusFirstField}>
      <SectionForm
        action="?/create"
        label={$content.createSong}
        onsaved={() => finishEditing(newSong)}
        oncancel={() => finishEditing(newSong)}
      >
        {@render songFields(undefined, sectionErrors(form, newSong))}
      </SectionForm>
    </div>
  {/if}

  <p class="border-t border-border px-5 py-3 text-xs text-muted sm:px-6">{$content.description}</p>
</Card>
