<script lang="ts">
  import { dueUnits } from "#lib/labels.js";
  import type { DueUnit } from "#lib/labels.js";

  import { hasAmount } from "../checklist";

  let { amount = $bindable(), unit = $bindable() }: { amount: number | null; unit: DueUnit } =
    $props();

  function setAmount(value: unknown) {
    amount = typeof value === "number" && Number.isFinite(value) ? value : null;
  }
</script>

<div class="flex gap-2">
  {#if hasAmount(unit)}
    <input
      type="number"
      min="0"
      class="input w-16"
      bind:value={() => amount, setAmount}
      aria-label="Anzahl"
    />
  {/if}
  <select class="input" bind:value={unit} aria-label="Fällig">
    {#each Object.entries(dueUnits) as [key, text] (key)}
      <option value={key}>{text}</option>
    {/each}
  </select>
</div>
