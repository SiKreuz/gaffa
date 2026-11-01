<script lang="ts">
  import { resolve } from "$app/paths";
  import { untrack } from "svelte";

  import { formatDate } from "#lib/format.js";

  import type { DueTasks } from "../checklist.types";
  import ChecklistRow from "./ChecklistRow.svelte";

  let { due, today }: { due: DueTasks; today: string } = $props();

  const groups = $state(untrack(() => due.groups));
</script>

<section aria-labelledby="due-tasks" class="flex flex-col gap-4 card p-5 sm:p-6">
  <div class="flex flex-wrap items-center gap-2">
    <h2 id="due-tasks" class="flex-1 text-lg font-semibold tracking-tight">Zu erledigen</h2>
    {#if due.overdue > 0}
      <span class="chip bg-danger-soft font-semibold text-danger">{due.overdue} überfällig</span>
    {/if}
    {#if due.soon > 0}
      <span class="chip bg-warning-soft font-semibold text-warning">
        {due.soon} in den nächsten 7 Tagen
      </span>
    {/if}
  </div>
  {#if groups.length === 0}
    <p class="text-sm text-muted">Nichts fällig in den nächsten 7 Tagen.</p>
  {:else}
    <div class="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
      {#each groups as group (group.gigId)}
        {@const href = resolve("/gigs/[id]", { id: group.gigId })}
        <div class="flex flex-col">
          <a {href} class="flex items-baseline justify-between gap-2 hover:text-accent">
            <span class="truncate text-sm font-semibold">{group.title}</span>
            <span class="shrink-0 text-xs text-muted">{formatDate(group.date)}</span>
          </a>
          {#each group.items as item (item.id)}
            <ChecklistRow
              {item}
              dueDate={item.dueDate}
              {today}
              details={{ note: item.note, link: item.link }}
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
      {due.later} weitere Aufgaben später fällig
    </p>
  {/if}
</section>
