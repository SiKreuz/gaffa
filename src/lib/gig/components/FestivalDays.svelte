<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { festivalDays } from "#lib/festival/festival.js";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { NewGigStage } from "../newGig.schema";

  let {
    festival,
    stage,
    days = $bindable([]),
    error,
  }: {
    festival: Pick<FestivalSummary, "startDate" | "endDate"> | undefined;
    stage: NewGigStage;
    days?: string[];
    error?: string;
  } = $props();

  const content = useIntlayer("FestivalDays");
  const format = useFormat();
  const single = $derived(stage === "confirmed");
  const choices = $derived(festival ? festivalDays(festival) : []);
  const picked = $derived(days.filter((day) => choices.includes(day)).toSorted());

  function toggle(day: string) {
    if (days.includes(day)) {
      days = days.filter((other) => other !== day);
    } else {
      days = single ? [day] : [...days, day];
    }
  }
</script>

<fieldset class="flex flex-col gap-2">
  <Label as="legend" class="mb-2">{single ? $content.day : $content.days}</Label>
  {#if festival}
    <div class="flex flex-wrap gap-2">
      {#each choices as day (day)}
        <Button
          variant="toggle"
          size="sm"
          aria-pressed={picked.includes(day)}
          onclick={() => toggle(day)}
        >
          {format.date(day)}
        </Button>
      {/each}
    </div>
    {#if !single}
      <p class="text-xs text-muted">{$content.hint}</p>
    {/if}
  {:else}
    <p class="text-sm text-muted">{$content.pickFestival}</p>
  {/if}
  {#if error}
    <Message tone="danger">{error}</Message>
  {/if}
  <input
    type="hidden"
    name="dates"
    value={JSON.stringify(picked.map((date) => ({ date, venueId: null })))}
  />
</fieldset>
