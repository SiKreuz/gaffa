<script lang="ts">
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { weekdays } from "#lib/enums.js";

  import type { Rehearsal, RehearsalSeries } from "../rehearsal.types";

  let {
    rehearsal,
    series,
    errors,
  }: { rehearsal: Rehearsal; series: RehearsalSeries; errors: Record<string, string> } = $props();

  const content = useIntlayer("RehearsalSeriesEditFields");

  let weekday = $derived(series.weekday);
</script>

<input type="hidden" name="from" value={rehearsal.date} />
<div class="flex flex-col gap-1.5">
  <Label as="span">{$content.weekdayLabel}</Label>
  <input type="hidden" name="weekday" value={weekday} />
  <SegmentedControl label={$content.weekdayLabel}>
    {#each weekdays as day (day)}
      <SegmentedItem active={weekday === day} onclick={() => (weekday = day)}>
        {$content.weekday[day]}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
  <div aria-live="polite">
    {#if weekday !== series.weekday}
      <Message tone="warning" live={false}>{$content.weekdayMoves}</Message>
    {/if}
  </div>
  {#if errors.weekday}
    <Message tone="danger">{errors.weekday}</Message>
  {/if}
</div>
<div class="grid gap-3 sm:grid-cols-3">
  <Field label={$content.start} error={errors.start}>
    <Input name="start" type="time" value={rehearsal.start} required />
  </Field>
  <Field label={$content.end} error={errors.end}>
    <Input name="end" type="time" value={rehearsal.end} required />
  </Field>
  <Field label={$content.until} hint={$content.untilHint} error={errors.until}>
    <Input name="until" type="date" value={series.until ?? ""} />
  </Field>
</div>
<Field label={$content.place} error={errors.place}>
  <Input name="place" value={rehearsal.place} />
</Field>
<Field label={$content.note} error={errors.notes}>
  <Input name="notes" value={rehearsal.notes} />
</Field>
<p class="text-sm text-muted">{$content.appliesFollowing}</p>
