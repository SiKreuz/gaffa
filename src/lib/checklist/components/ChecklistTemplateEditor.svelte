<script lang="ts">
  import { Plus, Trash2 } from "@lucide/svelte";
  import { untrack } from "svelte";

  import SectionForm from "#lib/components/SectionForm.svelte";
  import { checklistChecks, checklistPhases, dueUnits, keyOf, keys } from "#lib/labels.js";
  import type { ChecklistCheck, DueUnit } from "#lib/labels.js";

  import { dueToOffset, offsetToDue, phaseOf } from "../checklist";
  import type { ChecklistTemplateItem } from "../checklist.types";

  let { items, errors }: { items: ChecklistTemplateItem[]; errors: Record<string, string> } =
    $props();

  type Row = { label: string; amount: number | null; unit: DueUnit; check: ChecklistCheck | null };

  const rows: Row[] = $state(
    untrack(() =>
      items.map(({ label, dueOffsetDays, check }) => ({
        label,
        ...offsetToDue(dueOffsetDays),
        check,
      })),
    ),
  );

  const phases = $derived(
    keys(checklistPhases)
      .map((phase) => ({
        phase,
        rows: rows.filter((row) => phaseOf(dueToOffset(row.amount, row.unit)) === phase),
      }))
      .filter((group) => group.rows.length > 0),
  );

  const withoutAmount = new Set<DueUnit>(["none", "gigDay"]);

  const posted = $derived(
    rows.map((row) => (withoutAmount.has(row.unit) ? { ...row, amount: null } : row)),
  );

  function add() {
    rows.push({ label: "", amount: 1, unit: "weeksBefore", check: null });
  }

  function remove(row: Row) {
    rows.splice(rows.indexOf(row), 1);
  }

  function setAmount(row: Row, value: unknown) {
    row.amount = typeof value === "number" && Number.isFinite(value) ? value : null;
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
          {checklistPhases[group.phase]}
        </h2>
        {#each group.rows as row (row)}
          <div
            class="grid items-center gap-2 rounded-lg border border-border bg-bg p-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,14rem)_auto]"
          >
            <input class="input" bind:value={row.label} aria-label="Aufgabe" required />
            <div class="flex gap-2">
              {#if !withoutAmount.has(row.unit)}
                <input
                  type="number"
                  min="0"
                  class="input w-16"
                  bind:value={() => row.amount, (value) => setAmount(row, value)}
                  aria-label="Anzahl"
                />
              {/if}
              <select class="input" bind:value={row.unit} aria-label="Fällig">
                {#each Object.entries(dueUnits) as [unit, text] (unit)}
                  <option value={unit}>{text}</option>
                {/each}
              </select>
            </div>
            <select
              class="input"
              bind:value={() => row.check ?? "", (value) => setCheck(row, value)}
              aria-label="Hakt sich ab, wenn …"
            >
              <option value="">Von Hand</option>
              {#each Object.entries(checklistChecks) as [check, text] (check)}
                <option value={check}>{text}</option>
              {/each}
            </select>
            <button
              type="button"
              class="btn-icon hover:text-danger"
              onclick={() => remove(row)}
              aria-label="{row.label || 'Aufgabe'} entfernen"
            >
              <Trash2 class="size-4" />
            </button>
          </div>
        {/each}
      </div>
    {:else}
      <p
        class="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted"
      >
        Die Vorlage ist leer.
      </p>
    {/each}
    <div>
      <button type="button" class="btn h-9 btn-ghost px-3" onclick={add}>
        <Plus class="size-4" />
        Aufgabe hinzufügen
      </button>
    </div>
    {#if errors.items}<span class="text-sm text-danger" role="alert">{errors.items}</span>{/if}
  </div>
</SectionForm>
