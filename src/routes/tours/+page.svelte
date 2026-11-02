<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { ChevronRight, Plus, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("ToursPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{$content.tours} · GigOrga</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">{$content.tours}</h1>
    {#if !creating && !form && allowed("edit")}
      <button type="button" class="btn btn-primary" onclick={() => (creating = true)}
        ><Plus class="size-4" /> {$content.newTour}</button
      >
    {/if}
  </div>

  {#if creating || form}
    <form method="POST" use:enhance class="flex flex-col gap-4 card p-5 sm:p-6">
      <Field id="name" label={$content.tourName} error={form?.errors.name}>
        <input
          id="name"
          name="name"
          class="input"
          value={form?.values.name ?? ""}
          placeholder={$content.namePlaceholder}
          required
        />
      </Field>
      <div class="flex justify-end gap-2">
        <a href={resolve("/tours")} class="btn btn-ghost" onclick={() => (creating = false)}
          >{$content.cancel}</a
        >
        <button type="submit" class="btn btn-primary">{$content.create}</button>
      </div>
    </form>
  {/if}

  {#if data.tours.length > 0}
    <div class="divide-y divide-border overflow-hidden card">
      {#each data.tours as tour (tour.id)}
        <a
          href={resolve("/tours/[id]", { id: tour.id })}
          class="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2"
        >
          <span
            class="flex size-9 items-center justify-center rounded-lg bg-accent-soft text-accent"
            ><Route class="size-4" /></span
          >
          <div class="min-w-0 flex-1">
            <div class="font-medium">{tour.name}</div>
            <div class="text-sm text-muted">
              {#if tour.start && tour.end}
                {format.date(tour.start)}{tour.end === tour.start
                  ? ""
                  : ` – ${format.date(tour.end)}`}
                · {$content.gigCount(tour.gigCount)}
              {:else}
                {$content.noGigs}
              {/if}
            </div>
          </div>
          <ChevronRight class="size-4 text-muted" />
        </a>
      {/each}
    </div>
  {:else if !creating}
    <p class="text-sm text-muted">
      {$content.noTours}
    </p>
  {/if}
</div>
