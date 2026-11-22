<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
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

  const kinds = ["single", "multiDay", "weekly"] as const;
  let kind = $state<(typeof kinds)[number]>("single");
  const headings = {
    single: "newRehearsal",
    multiDay: "newMultiDay",
    weekly: "newSeries",
  } as const;
</script>

<Card as="section" aria-labelledby="new-rehearsal" padding="md" class="flex flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 id="new-rehearsal" class="font-semibold">{$content[headings[kind]]}</h2>
    <SegmentedControl label={$content.kind} size="sm">
      {#each kinds as option (option)}
        <SegmentedItem active={kind === option} onclick={() => (kind = option)}>
          {$content[option]}
        </SegmentedItem>
      {/each}
    </SegmentedControl>
  </div>
  {#key kind}
    <SectionForm action={kind === "weekly" ? "?/createSeries" : "?/create"} {onsaved} {oncancel}>
      {#if kind === "weekly"}
        <RehearsalSeriesFields {today} {errors} />
      {:else}
        <RehearsalFields {errors} multiDay={kind === "multiDay"} />
      {/if}
    </SectionForm>
  {/key}
</Card>
