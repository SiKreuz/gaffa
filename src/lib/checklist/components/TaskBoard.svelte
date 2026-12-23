<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import ColumnList from "@gaffa/ui/ColumnList.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { BookingTask } from "#lib/booking/booking.types.js";
  import BookingTaskRow from "#lib/booking/components/BookingTaskRow.svelte";
  import CollapseToggle from "#lib/components/CollapseToggle.svelte";
  import FinanceTaskRow from "#lib/finance/components/FinanceTaskRow.svelte";
  import type { FinanceTask } from "#lib/finance/finance.types.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { TaskGrouping } from "../checklist.schema";
  import type { OpenTask, TaskLevel } from "../checklist.types";
  import {
    isBookingTask,
    isFinanceTask,
    mergedTasks,
    taskBuckets,
    tasksByGig,
    withTicked,
  } from "../overview";
  import type { Task } from "../overview";
  import ChecklistRow from "./ChecklistRow.svelte";
  import TaskGig from "./TaskGig.svelte";

  let {
    tasks,
    bookingTasks = [],
    financeTasks = [],
    grouping,
    today,
  }: {
    tasks: OpenTask[];
    bookingTasks?: BookingTask[];
    financeTasks?: FinanceTask[];
    grouping: TaskGrouping;
    today: string;
  } = $props();

  const content = useIntlayer("TaskBoard");
  const format = useFormat();

  let ticked = $state<OpenTask[]>([]);
  const shown = $derived(mergedTasks(withTicked(tasks, ticked), bookingTasks, financeTasks));
  const buckets = $derived(taskBuckets(shown));
  const gigs = $derived(tasksByGig(shown));
  const withoutGig = $derived(shown.filter((task) => task.gig === null));
  const levels: TaskLevel[] = ["overdue", "soon", "later"];
  let laterCollapsed = $state(true);

  function tick(task: OpenTask, done: boolean) {
    ticked = done
      ? [...ticked, { ...task, done: true }]
      : ticked.filter((other) => other.id !== task.id);
  }

  const gigHref = (gig: OpenTask["gig"]) => resolve("/gigs/[id]", { id: gig.id });
</script>

{#snippet gigLabel(gig: OpenTask["gig"])}
  {[gig.title, gig.city, format.date(gig.date)].filter(Boolean).join(" · ")}
{/snippet}

{#snippet checklistRow(task: OpenTask, meta?: Snippet)}
  <ChecklistRow
    {meta}
    item={task}
    dueDate={task.dueDate}
    {today}
    details={{ doneBy: null, effect: task.effect, link: task.link }}
    linkBase={gigHref(task.gig)}
    action="?{grouping === 'gig' ? 'group=gig&' : ''}/toggleChecklistItem"
    ontoggle={(done) => tick(task, done)}
  />
{/snippet}

{#snippet row(task: Task, showGig: boolean)}
  {#snippet gigMeta()}
    {#if task.gig}<TaskGig gig={task.gig} href={gigHref(task.gig)} />{/if}
  {/snippet}
  <ColumnListRow as="li" class="border-t border-border px-4 first:border-t-0">
    {#if isBookingTask(task)}
      <BookingTaskRow
        {task}
        {today}
        grouped={grouping === "gig"}
        meta={showGig && task.gig ? gigMeta : undefined}
      />
    {:else if isFinanceTask(task)}
      <FinanceTaskRow {task} meta={showGig && task.gig ? gigMeta : undefined} />
    {:else}
      {@render checklistRow(task, showGig ? gigMeta : undefined)}
    {/if}
  </ColumnListRow>
{/snippet}

<div class="flex flex-col gap-5">
  <SegmentedControl as="nav" label={$content.grouping} size="md" class="self-start">
    <SegmentedItem
      href={resolve("/tasks")}
      active={grouping === "due"}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
    >
      {$content.byDue}
    </SegmentedItem>
    <SegmentedItem
      href="{resolve('/tasks')}?group=gig"
      active={grouping === "gig"}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
    >
      {$content.byGig}
    </SegmentedItem>
  </SegmentedControl>

  {#if shown.length === 0}
    <p class="text-sm text-muted">{$content.empty}</p>
  {:else if grouping === "due"}
    {#each levels as level (level)}
      {const items = $derived(buckets[level])}
      {#if items.length > 0}
        <Card as="section" aria-labelledby="tasks-{level}" class="flex flex-col py-1">
          <div class="flex items-center gap-2 px-4 py-2">
            <h2 id="tasks-{level}" class="flex flex-1 items-center gap-2 text-sm font-semibold">
              {$content[level]}
              <Badge
                tone={level === "overdue" ? "danger" : level === "soon" ? "warning" : "neutral"}
              >
                {items.length}
              </Badge>
            </h2>
            {#if level === "later"}
              <CollapseToggle
                title={$content.later.value}
                controls="tasks-later-list"
                bind:collapsed={laterCollapsed}
              />
            {/if}
          </div>
          <div id="tasks-{level}-list" hidden={level === "later" && laterCollapsed}>
            <ColumnList
              columns={["fit", "fill", { fit: "22rem" }, "fit"]}
              label={$content[level].value}
            >
              {#each items as task (task.id)}
                {@render row(task, true)}
              {/each}
            </ColumnList>
          </div>
        </Card>
      {/if}
    {/each}
  {:else}
    {#each gigs as group (group.gig.id)}
      <Card as="section" aria-labelledby="tasks-{group.gig.id}" class="flex flex-col py-1">
        <h2 id="tasks-{group.gig.id}" class="px-4 py-2 text-sm font-semibold">
          <Link href={gigHref(group.gig)} variant="quiet">
            {@render gigLabel(group.gig)}
          </Link>
        </h2>
        <ColumnList columns={["fit", "fill", "fit"]}>
          {#each group.tasks as task (task.id)}
            {@render row(task, false)}
          {/each}
        </ColumnList>
      </Card>
    {/each}
    {#if withoutGig.length > 0}
      <Card as="section" aria-labelledby="tasks-finances" class="flex flex-col py-1">
        <h2 id="tasks-finances" class="px-4 py-2 text-sm font-semibold">{$content.finances}</h2>
        <ColumnList columns={["fit", "fill", "fit"]} label={$content.finances.value}>
          {#each withoutGig as task (task.id)}
            {@render row(task, false)}
          {/each}
        </ColumnList>
      </Card>
    {/if}
  {/if}
</div>
