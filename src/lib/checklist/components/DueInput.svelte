<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { dueUnits, keys } from "#lib/labels.js";
  import type { DueUnit } from "#lib/labels.js";

  import { hasAmount } from "../checklist";

  let { amount = $bindable(), unit = $bindable() }: { amount: number | null; unit: DueUnit } =
    $props();

  const content = useIntlayer("DueInput");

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
      aria-label={$content.amount}
    />
  {/if}
  <select class="input" bind:value={unit} aria-label={$content.due}>
    {#each keys(dueUnits) as key (key)}
      <option value={key}>{$content.unit[key]}</option>
    {/each}
  </select>
</div>
