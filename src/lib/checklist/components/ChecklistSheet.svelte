<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Sheet from "@gaffa/ui/Sheet.svelte";
  import { ChevronRight, ListChecks, Pencil, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { checklistQuickDues } from "#lib/enums.js";
  import type { ChecklistPhase } from "#lib/enums.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { dueDate, groupByPhase, phaseOf } from "../checklist";
  import type { CheckSection, ChecklistItem } from "../checklist.types";
  import { checklistFacts, nextOpen, progress, resolveChecklist, rowDetails } from "../checks";
  import type { ChecklistGig } from "../checks";
  import { overdueCount } from "../overview";
  import { openSectionFromHash, revealSection } from "../sectionHash.svelte";
  import ChecklistEditor from "./ChecklistEditor.svelte";
  import ChecklistProgress from "./ChecklistProgress.svelte";
  import ChecklistRow from "./ChecklistRow.svelte";

  let {
    items,
    gig,
    songCount,
    today,
    errors,
    open = $bindable(false),
    editing = $bindable(false),
    onsection,
  }: {
    items: ChecklistItem[];
    gig: ChecklistGig;
    songCount: number;
    today: string;
    errors: Record<string, string>;
    open?: boolean;
    editing?: boolean;
    onsection: (section: CheckSection) => void;
  } = $props();

  openSectionFromHash((section) => onsection(section));

  const content = useIntlayer("ChecklistSheet");

  const quickDueOptions = $derived(
    Object.fromEntries(checklistQuickDues.map((key) => [key, $content.quickDue[key]])),
  );
  const facts = $derived(checklistFacts(gig, songCount));
  const resolved = $derived(resolveChecklist(items, facts));
  const total = $derived(progress(resolved));
  const overdue = $derived(
    overdueCount({ date: gig.basics.date, status: gig.basics.status, items: resolved }, today),
  );
  const phases = $derived(groupByPhase(resolved, (item) => item.dueOffsetDays));
  const next = $derived(nextOpen(resolved));
  let openPhase = $state<ChecklistPhase | null>(null);

  let adding = $state(false);
  let addFailure = $state<SaveFailure | null>(null);
  let tickFailure = $state<SaveFailure | null>(null);

  const add: SubmitFunction = () => {
    adding = true;
    return async ({ update }) => {
      await update();
      adding = false;
    };
  };
  const onAddFailure = (failure: SaveFailure | null) => (addFailure = failure);

  function show() {
    openPhase = next ? phaseOf(next.dueOffsetDays) : null;
    open = true;
  }

  function follow(section: CheckSection) {
    setOpen(false);
    onsection(section);
    revealSection(section);
  }

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      editing = false;
      addFailure = null;
      tickFailure = null;
    }
  }
</script>

{#if allowed("edit")}
  <Button size="sm" aria-haspopup="dialog" onclick={show}>
    <ListChecks />
    {$content.title}
    <span class="text-muted tabular-nums" aria-hidden="true">{total.done}/{total.total}</span>
    <span class="sr-only">{$content.progress({ done: total.done, total: total.total })}</span>
    {#if overdue > 0}
      <Badge variant="solid" tone="danger" size="sm">
        <span aria-hidden="true">{overdue}</span>
        <span class="sr-only">{$content.overdue({ count: overdue })}</span>
      </Badge>
    {/if}
  </Button>

  <Sheet bind:open={() => open, setOpen} title={$content.title} closeLabel={$content.close}>
    {#if items.length === 0}
      <form
        method="POST"
        action="?/applyChecklistTemplate"
        class="flex flex-col items-start gap-2"
        {@attach enhance(add, { onfailure: onAddFailure })}
      >
        <Button type="submit" size="sm" loading={adding}><Plus /> {$content.applyTemplate}</Button>
        <SaveFailed failure={addFailure} />
      </form>
    {:else if editing}
      <SectionForm
        action="?/checklist"
        onsaved={() => (editing = false)}
        oncancel={() => (editing = false)}
      >
        <ChecklistEditor items={resolved} {errors} />
      </SectionForm>
    {:else}
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 text-sm text-muted">
          <p class="flex flex-1 flex-wrap gap-x-1">
            <span>{$content.progress({ done: total.done, total: total.total })}</span>
            {#if overdue > 0}
              <span aria-hidden="true">·</span>
              <span class="font-medium text-danger">{$content.overdue({ count: overdue })}</span>
            {/if}
          </p>
          <Button size="sm" variant="subtle" onclick={() => (editing = true)}>
            <Pencil />
            {$content.editList}
          </Button>
        </div>
        <ChecklistProgress done={total.done} total={total.total} label={$content.title} />
      </div>
      {#if tickFailure}
        <div class="sticky top-0 z-10 bg-surface py-2"><SaveFailed failure={tickFailure} /></div>
      {/if}
      <div class="flex flex-col">
        {#each phases as group (group.phase)}
          {const count = $derived(progress(group.items))}
          <details class="group border-t border-border" open={group.phase === openPhase}>
            <summary
              class="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-semibold"
            >
              <ChevronRight
                class="size-4 text-muted transition-transform group-open:rotate-90 motion-reduce:transition-none"
                aria-hidden="true"
              />
              <span class="flex-1">{$content.phase[group.phase]}</span>
              <span class="text-xs font-normal text-muted tabular-nums">
                {count.done}/{count.total}
              </span>
            </summary>
            <div class="flex flex-col pb-2">
              {#each group.items as item (item.id)}
                <ChecklistRow
                  {item}
                  dueDate={dueDate(gig.basics.date, item.dueOffsetDays)}
                  {today}
                  details={rowDetails(item, facts)}
                  onfailure={(failure) => (tickFailure = failure)}
                  onlink={follow}
                />
              {/each}
            </div>
          </details>
        {/each}
      </div>
      <form
        method="POST"
        action="?/addChecklistItem"
        {@attach enhance(add, { onfailure: onAddFailure })}
        class="flex flex-wrap items-start gap-2 border-t border-border pt-4"
      >
        <label for="checklist-new" class="sr-only">{$content.newTask}</label>
        <Input
          id="checklist-new"
          name="label"
          class="min-w-40 flex-1"
          placeholder={$content.newTaskPlaceholder}
          aria-invalid={errors.label ? "true" : undefined}
          aria-describedby={errors.label ? "checklist-new-error" : undefined}
        />
        <label for="checklist-due" class="sr-only">{$content.due}</label>
        <div class="w-36">
          <Select id="checklist-due" name="due" options={quickDueOptions} value="weekBefore" />
        </div>
        <Button type="submit" loading={adding}>{$content.add}</Button>
        <SaveFailed failure={addFailure} class="w-full" />
        {#if errors.label}
          <Message tone="danger" id="checklist-new-error" class="w-full">{errors.label}</Message>
        {/if}
      </form>
    {/if}
  </Sheet>
{/if}
