<script lang="ts">
  import Card from "@gigorga/ui/Card.svelte";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionForm from "#lib/components/SectionForm.svelte";

  import RehearsalFields from "./RehearsalFields.svelte";
  import RehearsalSeriesFields from "./RehearsalSeriesFields.svelte";

  let {
    today,
    errors,
    onsaved,
    oncancel,
  }: {
    today: string;
    errors: Record<string, string>;
    onsaved: () => void;
    oncancel: () => void;
  } = $props();

  const content = useIntlayer("RehearsalForm");

  let weekly = $state(false);
</script>

<Card as="section" aria-labelledby="new-rehearsal" padding="md" class="flex flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 id="new-rehearsal" class="font-semibold">
      {weekly ? $content.newSeries : $content.newRehearsal}
    </h2>
    <SegmentedControl label={$content.repeat} size="sm">
      <SegmentedItem active={!weekly} onclick={() => (weekly = false)}
        >{$content.single}</SegmentedItem
      >
      <SegmentedItem active={weekly} onclick={() => (weekly = true)}
        >{$content.weekly}</SegmentedItem
      >
    </SegmentedControl>
  </div>
  {#key weekly}
    <SectionForm action={weekly ? "?/createSeries" : "?/create"} {onsaved} {oncancel}>
      {#if weekly}
        <RehearsalSeriesFields {today} {errors} />
      {:else}
        <RehearsalFields {errors} />
      {/if}
    </SectionForm>
  {/key}
</Card>
