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

  import { previewDates } from "../rehearsal";

  let { today, errors }: { today: string; errors: Record<string, string> } = $props();

  const content = useIntlayer("RehearsalSeriesFields");
  const format = useFormat();

  let weekday = $state<Weekday | null>(null);
  let from = $derived(today);
  let until = $state("");
  const previewCount = 6;

  const preview = $derived(
    weekday === null || from === ""
      ? null
      : previewDates({ weekday, from, until: until === "" ? null : until }, previewCount),
  );
  const first = $derived(preview?.dates.at(0));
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
  <Field label={$content.until} hint={$content.untilHint} error={errors.until}>
    <Input name="until" type="date" bind:value={until} />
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
  {#if preview !== null && first !== undefined && weekday !== null}
    <div class="flex flex-col gap-2 rounded-xl bg-surface-2 p-3">
      <p class="text-sm font-semibold">
        {#if until === ""}
          {$content.endlessSummary({
            every: $content.every[weekday].value,
            from: format.date(first),
          })}
        {:else}
          {$content.boundedSummary({
            every: $content.every[weekday].value,
            from: format.date(first),
            until: format.date(until),
          })}
        {/if}
      </p>
      <ul class="flex flex-wrap gap-1.5">
        {#each preview.dates as date (date)}
          <li><Badge>{format.date(date)}</Badge></li>
        {/each}
      </ul>
      {#if preview.more}
        <p class="text-sm text-muted">{$content.more}</p>
      {/if}
      <p class="text-xs text-muted">{$content.horizonNote}</p>
    </div>
  {/if}
</div>
