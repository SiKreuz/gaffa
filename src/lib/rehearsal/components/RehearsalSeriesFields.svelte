<script lang="ts">
  import Badge from "@gigorga/ui/Badge.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { weekdays } from "#lib/enums.js";
  import type { Weekday } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { maxSeriesDates, seriesDates } from "../rehearsal";

  let { today, errors }: { today: string; errors: Record<string, string> } = $props();

  const content = useIntlayer("RehearsalSeriesFields");
  const format = useFormat();

  let weekday = $state<Weekday | null>(null);
  let from = $derived(today);
  let until = $state("");

  const dates = $derived(
    weekday === null || from === "" || until === "" ? [] : seriesDates({ weekday, from, until }),
  );
</script>

<div class="flex flex-col gap-1.5">
  <Label as="span">{$content.weekdayLabel}</Label>
  <input type="hidden" name="weekday" value={weekday ?? ""} />
  <SegmentedControl label={$content.weekdayLabel}>
    {#each weekdays as day (day)}
      <SegmentedItem active={weekday === day} onclick={() => (weekday = day)}>
        {$content.weekday[day]}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
  {#if errors.weekday}
    <Message tone="danger">{errors.weekday}</Message>
  {/if}
</div>
<div class="grid gap-3 sm:grid-cols-2">
  <Field label={$content.from} error={errors.from}>
    <Input name="from" type="date" bind:value={from} required />
  </Field>
  <Field label={$content.until} error={errors.until}>
    <Input name="until" type="date" bind:value={until} required />
  </Field>
  <Field label={$content.start} error={errors.start}>
    <Input name="start" type="time" required />
  </Field>
  <Field label={$content.end} error={errors.end}>
    <Input name="end" type="time" required />
  </Field>
</div>
<Field label={$content.place} error={errors.place}>
  <Input name="place" />
</Field>
<Field label={$content.note} error={errors.notes}>
  <Input name="notes" />
</Field>
<div aria-live="polite">
  {#if dates.length > 0}
    <div class="flex flex-col gap-2 rounded-xl bg-surface-2 p-3">
      <p class="text-sm font-semibold">{$content.dateCount({ count: dates.length })}</p>
      {#if dates.length > maxSeriesDates}
        <Message tone="danger" live={false}>{$content.tooMany}</Message>
      {/if}
      <ul class="flex flex-wrap gap-1.5">
        {#each dates as date (date)}
          <li><Badge>{format.date(date)}</Badge></li>
        {/each}
      </ul>
    </div>
  {/if}
</div>
