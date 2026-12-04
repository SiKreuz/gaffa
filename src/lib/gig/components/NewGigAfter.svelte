<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { defaultFollowUpWeeks } from "#lib/booking/booking.js";
  import FollowUpWeeks from "#lib/booking/components/FollowUpWeeks.svelte";

  import type { NewGigStage } from "../newGig.schema";

  let {
    stage,
    answerDays,
    first,
    errors,
    answerBy = $bindable(""),
    weeks = $bindable(defaultFollowUpWeeks),
  }: {
    stage: NewGigStage;
    answerDays: number | null;
    first: string;
    errors: Record<string, string>;
    answerBy?: string;
    weeks?: number;
  } = $props();

  const content = useIntlayer("NewGigAfter");
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <h2 class="text-base font-semibold">{$content.title[stage]}</h2>
  {#if stage === "requested"}
    <FollowUpWeeks bind:weeks />
  {:else if stage === "pending"}
    <Field
      label={$content.answerBy}
      error={errors.answerBy}
      hint={answerDays === null
        ? $content.optional
        : $content.answerDaysHint({ count: answerDays })}
    >
      <DateInput name="answerBy" bind:value={answerBy} max={first || undefined} />
    </Field>
  {/if}
  <Field label={$content.note} error={errors.note}>
    <Textarea name="note" rows={3} maxlength={5000} />
  </Field>
</Card>
