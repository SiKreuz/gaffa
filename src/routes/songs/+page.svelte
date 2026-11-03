<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { Music, Plus, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import { formatSongDuration } from "#lib/song/song.js";
  import type { Song } from "#lib/song/song.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const errorsFor = (name: string) => sectionErrors(form, name);
  let adding = $state(false);

  const content = useIntlayer("SongsPage");
</script>

<svelte:head>
  <title>{$content.songs} · GigOrga</title>
</svelte:head>

{#snippet songFields(song: Song | undefined, errors: Record<string, string>)}
  <div class="grid gap-3 sm:grid-cols-[1fr_6rem]">
    <Field label={$content.title} error={errors.title}>
      <Input name="title" value={song?.title ?? ""} required />
    </Field>
    <Field label={$content.duration} error={errors.duration}>
      <Input
        name="duration"
        class="tabular-nums"
        inputmode="numeric"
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

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <PageTitle>{$content.songs}</PageTitle>

  <SectionCard
    id="songs"
    title={$content.repertoire}
    icon={Music}
    description={$content.description}
  >
    <div class="flex flex-col gap-4">
      {#each data.songs as song (song.id)}
        <div class="rounded-xl border border-border bg-bg p-4">
          <SectionForm action="?/update">
            <input type="hidden" name="id" value={song.id} />
            {@render songFields(song, errorsFor(song.id))}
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
      {:else}
        {#if !adding}<p class="text-sm text-muted">{$content.noSongs}</p>{/if}
      {/each}

      {#if allowed("edit")}
        {#if adding || (form?.section === "new" && !form.success)}
          <form
            method="POST"
            action="?/create"
            class="flex flex-col gap-4 rounded-xl border border-accent/40 p-4"
            use:enhance={() =>
              async ({ result, update }) => {
                await update();
                if (result.type === "success") adding = false;
              }}
          >
            {@render songFields(undefined, errorsFor("new"))}
            <div class="flex justify-end gap-2">
              <Button onclick={() => (adding = false)}>{$content.cancel}</Button>
              <Button type="submit" variant="primary">{$content.createSong}</Button>
            </div>
          </form>
        {:else}
          <div>
            <Button onclick={() => (adding = true)}><Plus /> {$content.addSong}</Button>
          </div>
        {/if}
      {/if}
    </div>
  </SectionCard>
</div>
