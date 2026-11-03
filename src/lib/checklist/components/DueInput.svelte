<script lang="ts">
  import Input from "@gigorga/ui/Input.svelte";
  import Select from "@gigorga/ui/Select.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { dueUnits } from "#lib/enums.js";
  import type { DueUnit } from "#lib/enums.js";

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
    <Input
      type="number"
      min="0"
      class="w-16"
      bind:value={() => amount, setAmount}
      aria-label={$content.amount}
    />
  {/if}
  <Select bind:value={unit} aria-label={$content.due}>
    {#each dueUnits as key (key)}
      <option value={key}>{$content.unit[key]}</option>
    {/each}
  </Select>
</div>
