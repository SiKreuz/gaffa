<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ChevronRight, Plus, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("ToursPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{$content.tours} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <PageTitle>{$content.tours}</PageTitle>
    {#if !creating && !form && allowed("edit")}
      <Button variant="primary" onclick={() => (creating = true)}>
        <Plus />
        {$content.newTour}
      </Button>
    {/if}
  </div>

  {#if creating || form}
    <Card padding="lg">
      <form method="POST" action="?/create" {@attach enhance()} class="flex flex-col gap-4">
        <Field label={$content.tourName} error={form?.errors?.name}>
          <Input
            name="name"
            value={form?.values?.name ?? ""}
            placeholder={$content.namePlaceholder}
            required
          />
        </Field>
        <div class="flex justify-end gap-2">
          <Button href={resolve("/tours")} onclick={() => (creating = false)}>
            {$content.cancel}
          </Button>
          <Button type="submit" variant="primary">{$content.create}</Button>
        </div>
      </form>
    </Card>
  {/if}

  {#if data.tours.length > 0}
    <Card divided>
      {#each data.tours as tour (tour.id)}
        <a
          href={resolve("/tours/[id]", { id: tour.id })}
          class="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2"
        >
          <IconTile size="md"><Route /></IconTile>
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
    </Card>
  {:else if !creating}
    <p class="text-sm text-muted">
      {$content.noTours}
    </p>
  {/if}
</div>
