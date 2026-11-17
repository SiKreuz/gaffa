<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { Plus, Trash2 } from "@lucide/svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionForm from "#lib/components/SectionForm.svelte";
  import { checklistChecks, keyOf } from "#lib/enums.js";
  import type { ChecklistCheck, DueUnit } from "#lib/enums.js";

  import { dueToOffset, groupByPhase, offsetToDue, postedDue } from "../checklist";
  import type { ChecklistTemplateItem } from "../checklist.types";
  import DueInput from "./DueInput.svelte";

  let { items, errors }: { items: ChecklistTemplateItem[]; errors: Record<string, string> } =
    $props();

  const content = useIntlayer("ChecklistTemplateEditor");

  type Row = {
    label: string;
    amount: number | null;
    unit: DueUnit;
    check: ChecklistCheck | null;
    placedAt: number | null;
  };

  const rows: Row[] = $state(
    untrack(() =>
      items.map(({ label, dueOffsetDays, check }) => ({
        label,
        ...offsetToDue(dueOffsetDays),
        check,
        placedAt: dueOffsetDays,
      })),
    ),
  );

  const phases = $derived(groupByPhase(rows, (row) => row.placedAt));
  const posted = $derived(
    rows.map(({ label, amount, unit, check }) => postedDue({ label, amount, unit, check })),
  );

  function add() {
    rows.push({ label: "", amount: 1, unit: "weeksBefore", check: null, placedAt: -7 });
  }

  function place(row: Row, event: FocusEvent & { currentTarget: HTMLElement }) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    row.placedAt = dueToOffset(row.amount, row.unit);
  }

  function remove(row: Row) {
    rows.splice(rows.indexOf(row), 1);
  }

  function setCheck(row: Row, value: string) {
    row.check = value === "" ? null : keyOf(checklistChecks, value);
  }
</script>

<SectionForm action="?/checklist">
  <input type="hidden" name="items" value={JSON.stringify(posted)} />
  <div class="flex flex-col gap-5">
    {#each phases as group (group.phase)}
      <div role="group" aria-labelledby="phase-{group.phase}" class="flex flex-col gap-2">
        <h2 id="phase-{group.phase}" class="text-sm font-semibold text-muted">
          {$content.phase[group.phase]}
        </h2>
        {#each group.items as row (row)}
          <div
            onfocusout={(event) => place(row, event)}
            class="grid items-center gap-2 rounded-lg border border-border bg-bg p-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,14rem)_auto]"
          >
            <Input bind:value={row.label} aria-label={$content.task} required />
            <DueInput bind:amount={row.amount} bind:unit={row.unit} />
            <Select
              bind:value={() => row.check ?? "", (value) => setCheck(row, String(value))}
              aria-label={$content.checksWhen}
            >
              <option value="">{$content.byHand}</option>
              {#each checklistChecks as check (check)}
                <option value={check}>{$content.check[check]}</option>
              {/each}
            </Select>
            <IconButton
              tone="danger"
              onclick={() => remove(row)}
              label={$content.removeTask({ task: row.label || $content.task })}
            >
              <Trash2 class="size-4" />
            </IconButton>
          </div>
        {/each}
      </div>
    {:else}
      <p
        class="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted"
      >
        {$content.empty}
      </p>
    {/each}
    <div>
      <Button size="md" onclick={add}>
        <Plus />
        {$content.addTask}
      </Button>
    </div>
    {#if errors.items}<Message tone="danger">{errors.items}</Message>{/if}
  </div>
</SectionForm>
