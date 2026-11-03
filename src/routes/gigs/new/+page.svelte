<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
  import type { GigStatus } from "#lib/enums.js";
  import { findByName } from "#lib/venue/venue.js";

  let { data, form } = $props();

  const content = useIntlayer("NewGigPage");

  const statuses: GigStatus[] = ["inquiry", "option", "confirmed", "contracted"];
  let status = $derived(form?.values?.status ?? "confirmed");
  let venueName = $state("");
  const known = $derived(findByName(data.venues, venueName) !== undefined);
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

<div class="mx-auto max-w-lg">
  <h1 class="mb-6 text-2xl font-semibold tracking-tight">{$content.heading}</h1>
  <form method="POST" use:enhance class="flex flex-col gap-5 card p-5 sm:p-6">
    <Field id="date" label={$content.when} error={form?.errors?.date}>
      <input
        id="date"
        name="date"
        type="date"
        class="input"
        value={form?.values?.date ?? ""}
        required
      />
    </Field>
    <Field
      id="venueName"
      label={$content.where}
      error={form?.errors?.venueName}
      hint={venueName.trim() && !known ? $content.newVenue : undefined}
    >
      <input
        id="venueName"
        name="venueName"
        class="input"
        list="venues"
        placeholder={$content.venue}
        autocomplete="off"
        bind:value={venueName}
      />
      <datalist id="venues">
        {#each data.venues as venue (venue.id)}<option value={venue.name}>{venue.city}</option
          >{/each}
      </datalist>
    </Field>
    <Field id="title" label={$content.name} hint={$content.nameHint}>
      <input
        id="title"
        name="title"
        class="input"
        value={form?.values?.title ?? ""}
        placeholder={$content.namePlaceholder}
      />
    </Field>
    <fieldset class="flex flex-col gap-1.5">
      <legend class="mb-1.5 label">{$content.status}</legend>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {#each statuses as key (key)}
          <label
            class={[
              "cursor-pointer rounded-lg border px-3 py-2 text-center text-sm transition-colors",
              status === key
                ? "border-accent bg-accent-soft font-medium text-accent"
                : "border-border hover:bg-surface-2",
            ]}
          >
            <input type="radio" name="status" value={key} class="sr-only" bind:group={status} />
            {$content.gigStatus[key]}
          </label>
        {/each}
      </div>
    </fieldset>
    <div class="flex justify-end gap-2 border-t border-border pt-4">
      <Button href={resolve("/")}>{$content.cancel}</Button>
      <Button type="submit" variant="primary">{$content.create}</Button>
    </div>
  </form>
</div>
