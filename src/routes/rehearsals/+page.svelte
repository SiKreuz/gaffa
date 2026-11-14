<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CollapseToggle from "#lib/components/CollapseToggle.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import RehearsalForm from "#lib/rehearsal/components/RehearsalForm.svelte";
  import RehearsalRow from "#lib/rehearsal/components/RehearsalRow.svelte";
  import { splitByDate } from "#lib/rehearsal/rehearsal.js";
  import type { Rehearsal } from "#lib/rehearsal/rehearsal.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  let adding = $state(false);
  let pastCollapsed = $state(true);

  const split = $derived(splitByDate(data.rehearsals, data.today));
  const errorsFor = (section: string) => sectionErrors(form, section);

  const content = useIntlayer("RehearsalsPage");
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

{#snippet list(rehearsals: Rehearsal[])}
  <Card as="ul" divided>
    {#each rehearsals as rehearsal (rehearsal.id)}
      <li id="rehearsal-{rehearsal.id}" class="scroll-mt-20 p-4">
        <RehearsalRow {rehearsal} errors={errorsFor(rehearsal.id)} />
      </li>
    {/each}
  </Card>
{/snippet}

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <div class="flex flex-wrap items-center gap-3">
    <PageTitle>{$content.title}</PageTitle>
    {#if allowed("edit") && !adding}
      <Button variant="primary" size="md" class="ml-auto" onclick={() => (adding = true)}>
        <Plus />
        {$content.add}
      </Button>
    {/if}
  </div>

  {#if adding}
    <RehearsalForm
      today={data.today}
      errors={errorsFor("new")}
      onsaved={() => (adding = false)}
      oncancel={() => (adding = false)}
    />
  {/if}

  <section aria-labelledby="upcoming" class="flex flex-col gap-2">
    <h2 id="upcoming" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
      {$content.upcoming}
    </h2>
    {#if split.upcoming.length > 0}
      {@render list(split.upcoming)}
    {:else}
      <Card>
        <EmptyState title={$content.empty} description={$content.emptyHint} />
      </Card>
    {/if}
  </section>

  {#if split.past.length > 0}
    <section aria-labelledby="past" class="flex flex-col gap-2">
      <div class="flex items-center gap-1">
        <h2 id="past" class="px-1 text-sm font-medium text-muted">
          {$content.past} ({split.past.length})
        </h2>
        <CollapseToggle
          title={$content.past.value}
          controls="past-rehearsals"
          bind:collapsed={pastCollapsed}
        />
      </div>
      <div id="past-rehearsals" hidden={pastCollapsed}>
        {@render list(split.past)}
      </div>
    </section>
  {/if}
</div>
