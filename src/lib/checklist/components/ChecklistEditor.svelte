<script lang="ts">
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import { Trash2 } from "@lucide/svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { DueUnit } from "#lib/enums.js";

  import { offsetToDue, postedDue } from "../checklist";
  import type { ChecklistItem } from "../checklist.types";
  import DueInput from "./DueInput.svelte";

  let { items, errors }: { items: ChecklistItem[]; errors: Record<string, string> } = $props();

  const content = useIntlayer("ChecklistEditor");

  type Row = { id: string; label: string; amount: number | null; unit: DueUnit };

  const rows: Row[] = $state(
    untrack(() =>
      items.map(({ id, label, dueOffsetDays }) => ({ id, label, ...offsetToDue(dueOffsetDays) })),
    ),
  );
  const posted = $derived(rows.map((row) => postedDue(row)));
</script>

<input type="hidden" name="items" value={JSON.stringify(posted)} />
<div class="flex flex-col gap-2">
  {#each rows as row (row.id)}
    <div
      class="grid items-center gap-2 rounded-lg border border-border bg-bg p-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      <Input bind:value={row.label} aria-label={$content.task} required />
      <DueInput bind:amount={row.amount} bind:unit={row.unit} />
      <IconButton
        tone="danger"
        onclick={() => rows.splice(rows.indexOf(row), 1)}
        label={$content.removeTask({ task: row.label || $content.task })}
      >
        <Trash2 class="size-4" />
      </IconButton>
    </div>
  {/each}
</div>
{#if errors.items}<Message tone="danger">{errors.items}</Message>{/if}
