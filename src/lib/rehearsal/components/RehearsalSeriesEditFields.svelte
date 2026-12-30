<script lang="ts">
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import TimeInput from "@gaffa/ui/TimeInput.svelte";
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
{#if errors.from}
  <Message tone="danger">{errors.from}</Message>
{/if}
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
    <TimeInput name="start" value={rehearsal.start} required />
  </Field>
  <Field label={$content.end} error={errors.end}>
    <TimeInput name="end" value={rehearsal.end} required />
  </Field>
  <Field label={$content.until} hint={$content.untilHint} error={errors.until}>
    <DateInput name="until" value={series.until ?? ""} />
  </Field>
</div>
<Field label={$content.place} error={errors.place}>
  <Input name="place" value={rehearsal.place} />
</Field>
<Field label={$content.note} error={errors.notes}>
  <Input name="notes" value={rehearsal.notes} />
</Field>
<div class="flex flex-col gap-1 text-sm text-muted">
  <p>{$content.appliesFollowing}</p>
  {#if weekday === series.weekday}
    <p>{$content.answersKept}</p>
  {/if}
</div>
