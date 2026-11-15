<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Rehearsal } from "../rehearsal.types";
  import RehearsalFields from "./RehearsalFields.svelte";
  import RehearsalSeriesEditFields from "./RehearsalSeriesEditFields.svelte";
  import SeriesDeleteButton from "./SeriesDeleteButton.svelte";

  let {
    rehearsal,
    errors,
    ondone,
  }: { rehearsal: Rehearsal; errors: Record<string, string>; ondone: () => void } = $props();

  const content = useIntlayer("RehearsalEditor");
  const format = useFormat();

  let following = $state(false);
</script>

<SectionForm
  action={following ? "?/updateSeries" : "?/update"}
  label={following ? $content.saveSeries.value : undefined}
  onsaved={ondone}
  oncancel={ondone}
>
  <input type="hidden" name="id" value={rehearsal.id} />
  {#if rehearsal.series}
    <SegmentedControl label={$content.scope}>
      <SegmentedItem active={!following} onclick={() => (following = false)}>
        {$content.onlyThis}
      </SegmentedItem>
      <SegmentedItem active={following} onclick={() => (following = true)}>
        {$content.following}
      </SegmentedItem>
    </SegmentedControl>
  {/if}
  {#if rehearsal.series && following}
    <RehearsalSeriesEditFields {rehearsal} series={rehearsal.series} {errors} />
  {:else}
    <RehearsalFields {rehearsal} {errors} />
    {#if rehearsal.series}
      <p class="text-sm text-muted">{$content.onlyThisNote}</p>
    {/if}
  {/if}
  {#snippet extra()}
    <div class="mr-auto flex flex-wrap gap-2">
      {#if !rehearsal.cancelled}
        <Button type="submit" size="md" formaction="?/cancel" formnovalidate>
          {$content.cancelRehearsal}
        </Button>
      {/if}
      {#if rehearsal.series}
        <SeriesDeleteButton {rehearsal} series={rehearsal.series} />
      {:else}
        <ConfirmButton
          message={$content.confirmDelete({ date: format.date(rehearsal.date) })}
          label={$content.delete}
          formaction="?/delete"
        >
          <Trash2 />
        </ConfirmButton>
      {/if}
    </div>
  {/snippet}
</SectionForm>
