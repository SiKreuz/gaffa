<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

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
  <PageTitle class="mb-6">{$content.heading}</PageTitle>
  <Card padding="lg">
    <form method="POST" use:enhance class="flex flex-col gap-5">
      <Field label={$content.when} error={form?.errors?.date}>
        <Input name="date" type="date" value={form?.values?.date ?? ""} required />
      </Field>
      <Field
        label={$content.where}
        error={form?.errors?.venueName}
        hint={venueName.trim() && !known ? $content.newVenue : undefined}
      >
        <Input
          name="venueName"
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
      <Field label={$content.name} hint={$content.nameHint}>
        <Input
          name="title"
          value={form?.values?.title ?? ""}
          placeholder={$content.namePlaceholder}
        />
      </Field>
      <fieldset class="flex flex-col gap-1.5">
        <Label as="legend" class="mb-1.5">{$content.status}</Label>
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
  </Card>
</div>
