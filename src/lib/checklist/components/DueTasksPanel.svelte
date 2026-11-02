<script lang="ts">
  import { resolve } from "$app/paths";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CollapseToggle from "#lib/components/CollapseToggle.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { DueTasks } from "../checklist.types";
  import ChecklistRow from "./ChecklistRow.svelte";

  let { due, today }: { due: DueTasks; today: string } = $props();

  const content = useIntlayer("DueTasksPanel");
  const format = useFormat();

  const groups = $state(untrack(() => due.groups));
  let collapsed = $state(false);
</script>

<section aria-labelledby="due-tasks" class="flex flex-col gap-4 card p-5 sm:p-6">
  <div class="flex flex-wrap items-center gap-2">
    <h2 id="due-tasks" class="flex-1 text-lg font-semibold tracking-tight">{$content.title}</h2>
    {#if due.overdue > 0}
      <span class="chip bg-danger-soft font-semibold text-danger"
        >{$content.overdue({ count: due.overdue })}</span
      >
    {/if}
    {#if due.soon > 0}
      <span class="chip bg-warning-soft font-semibold text-warning">
        {$content.soon({ count: due.soon })}
      </span>
    {/if}
    <CollapseToggle title={$content.title.value} controls="due-tasks-body" bind:collapsed />
  </div>
  <div id="due-tasks-body" class="flex flex-col gap-4" hidden={collapsed}>
    {#if !collapsed}
      {@render body()}
    {/if}
  </div>
</section>

{#snippet body()}
  {#if groups.length === 0}
    <p class="text-sm text-muted">{$content.nothingDue}</p>
  {:else}
    <div class="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
      {#each groups as group (group.gigId)}
        {@const href = resolve("/gigs/[id]", { id: group.gigId })}
        <div class="flex flex-col">
          <a {href} class="flex items-baseline justify-between gap-2 hover:text-accent">
            <span class="truncate text-sm font-semibold">{group.title}</span>
            <span class="shrink-0 text-xs text-muted">{format.date(group.date)}</span>
          </a>
          {#each group.items as item (item.id)}
            <ChecklistRow
              {item}
              dueDate={item.dueDate}
              {today}
              details={{ doneBy: null, effect: item.effect, link: item.link }}
              linkBase={href}
              ontoggle={(done) => (item.done = done)}
            />
          {/each}
        </div>
      {/each}
    </div>
  {/if}
  {#if due.later > 0}
    <p class="border-t border-border pt-3 text-xs text-muted">
      {$content.later({ count: due.later })}
    </p>
  {/if}
{/snippet}
