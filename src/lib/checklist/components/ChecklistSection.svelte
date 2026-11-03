<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import { ListChecks, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { checklistQuickDues } from "#lib/enums.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { dueDate, groupByPhase } from "../checklist";
  import type { ChecklistItem } from "../checklist.types";
  import { checklistFacts, progress, resolveChecklist, rowDetails } from "../checks";
  import type { ChecklistGig } from "../checks";
  import ChecklistEditor from "./ChecklistEditor.svelte";
  import ChecklistProgress from "./ChecklistProgress.svelte";
  import ChecklistRow from "./ChecklistRow.svelte";

  let {
    items,
    gig,
    songCount,
    today,
    errors,
    editing = $bindable(false),
  }: {
    items: ChecklistItem[];
    gig: ChecklistGig;
    songCount: number;
    today: string;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("ChecklistSection");

  const quickDueOptions = $derived(
    Object.fromEntries(checklistQuickDues.map((key) => [key, $content.quickDue[key]])),
  );
  const facts = $derived(checklistFacts(gig, songCount));
  const resolved = $derived(resolveChecklist(items, facts));
  const total = $derived(progress(resolved));
  const phases = $derived(groupByPhase(resolved, (item) => item.dueOffsetDays));
</script>

{#if allowed("edit")}
  {#if items.length === 0}
    <form method="POST" action="?/applyChecklistTemplate" use:enhance>
      <button type="submit" class="chip gap-1.5 hover:text-accent">
        <Plus class="size-3.5" />
        {$content.applyTemplate}
      </button>
    </form>
  {:else}
    <Section
      id="checklist"
      title={$content.title}
      icon={ListChecks}
      action="?/checklist"
      collapsible
      bind:editing
    >
      {#snippet meta()}
        {$content.progress({ done: total.done, total: total.total })}
      {/snippet}
      {#snippet summary()}
        <div class="flex flex-col gap-4">
          <ChecklistProgress done={total.done} total={total.total} label={$content.title} />
          <div class="grid gap-x-8 gap-y-4 lg:grid-cols-3">
            {#each phases as group (group.phase)}
              {@const count = progress(group.items)}
              <div class="flex flex-col">
                <h3 class="flex items-baseline justify-between text-sm font-semibold">
                  <span>{$content.phase[group.phase]}</span>
                  <span class="text-xs font-normal text-muted tabular-nums">
                    {count.done}/{count.total}
                  </span>
                </h3>
                {#each group.items as item (item.id)}
                  <ChecklistRow
                    {item}
                    dueDate={dueDate(gig.basics.date, item.dueOffsetDays)}
                    {today}
                    details={rowDetails(item, facts)}
                  />
                {/each}
              </div>
            {/each}
          </div>
          <form
            method="POST"
            action="?/addChecklistItem"
            use:enhance
            class="flex flex-wrap items-start gap-2 border-t border-border pt-4"
          >
            <label for="checklist-new" class="sr-only">{$content.newTask}</label>
            <Input
              id="checklist-new"
              name="label"
              class="min-w-48 flex-1"
              placeholder={$content.newTaskPlaceholder}
              aria-invalid={errors.label ? "true" : undefined}
              aria-describedby={errors.label ? "checklist-new-error" : undefined}
            />
            <label for="checklist-due" class="sr-only">{$content.due}</label>
            <div class="w-40">
              <Select id="checklist-due" name="due" options={quickDueOptions} value="weekBefore" />
            </div>
            <Button type="submit">{$content.add}</Button>
            {#if errors.label}
              <Message tone="danger" id="checklist-new-error" class="w-full">
                {errors.label}
              </Message>
            {/if}
          </form>
        </div>
      {/snippet}
      {#snippet form()}
        <ChecklistEditor {items} {errors} />
      {/snippet}
    </Section>
  {/if}
{/if}
