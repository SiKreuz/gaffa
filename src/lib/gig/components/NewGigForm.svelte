<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { defaultFollowUpWeeks, newDateRow } from "#lib/booking/booking.js";
  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import DealTerms from "#lib/deal/components/DealTerms.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import type { RequestTarget } from "#lib/enums.js";
  import { todayIso } from "#lib/format.js";
  import type { FormFailure } from "#lib/forms.js";
  import type { ActId, FestivalId, VenueId } from "#lib/ids.js";
  import type { Created } from "#lib/quickCreate.js";

  import {
    answerByFor,
    festivalsFor,
    keptForStage,
    mayBeAnnounced,
    newGigCount,
    plannedDates,
  } from "../newGig";
  import { gigType, openFestivalDay } from "../newGig.schema";
  import type { NewGigStage } from "../newGig.schema";
  import type { NewGigChoices } from "../newGig.types";
  import NewGigAfter from "./NewGigAfter.svelte";
  import NewGigCounterpart from "./NewGigCounterpart.svelte";
  import NewGigStagePicker from "./NewGigStagePicker.svelte";
  import NewGigSummary from "./NewGigSummary.svelte";
  import NewGigWhen from "./NewGigWhen.svelte";

  let {
    choices,
    stage: initialStage,
    to: initialTo,
    cancelHref,
    form = null,
  }: {
    choices: NewGigChoices;
    stage: NewGigStage;
    to: RequestTarget;
    cancelHref?: string;
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("NewGigForm");
  const { venues, acts, contacts, tours, options, answerDays, request } = $derived(choices);

  // Reloaded page data is a new object: only a changed value may reset the user's choice.
  const askedStage = $derived(initialStage);
  const askedTo = $derived(initialTo);
  let stage = $derived(askedStage);
  let to = $derived(askedTo);
  let actId: ActId | null = $state(null);
  let festivalId: FestivalId | null = $state(null);
  let dates = $state([newDateRow()]);
  let days: string[] = $state([]);
  let weeks = $state<number>(defaultFollowUpWeeks);
  let chosenAnswerBy: string | null = $state(null);
  let pending = $state(false);
  let failure = $state<SaveFailure | null>(null);
  let createdActs: Created<ActId>[] = $state([]);
  let createdVenues: Created<VenueId>[] = $state([]);

  const errors = $derived(form?.errors ?? {});
  const festivals = $derived(festivalsFor(stage, choices.festivals, todayIso()));
  const festival = $derived(festivals.find((entry) => entry.id === festivalId));
  const draft = $derived({ stage, to, dates, days, festival });
  const count = $derived(newGigCount(draft));
  const first = $derived(plannedDates(draft)[0] ?? "");
  const answerBy = $derived(
    answerByFor({ chosen: chosenAnswerBy, first, today: todayIso(), answerDays }),
  );

  function setStage(next: NewGigStage) {
    stage = next;
    ({ dates, days } = keptForStage({ ...draft, stage: next }));
  }
</script>

<form
  method="POST"
  class="grid gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
  {@attach enhance(
    () => {
      pending = true;
      return async ({ update }) => {
        await update({ reset: false });
        pending = false;
      };
    },
    { onfailure: (next) => (failure = next) },
  )}
>
  <div class="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
    <NewGigStagePicker {stage} onchange={setStage} />
    <NewGigCounterpart
      {stage}
      {venues}
      {acts}
      {festivals}
      {contacts}
      {errors}
      bind:to
      bind:actId
      bind:festivalId
      bind:createdActs
      bind:createdVenues
    />
    <NewGigWhen
      {stage}
      {to}
      {festival}
      {acts}
      {actId}
      {options}
      {venues}
      {tours}
      {errors}
      {createdActs}
      bind:createdVenues
      bind:dates
      bind:days
    />
    <Card as="section" padding="lg" class="flex flex-col gap-4">
      <h2 class="text-base font-semibold">{$content.deal}</h2>
      <DealTerms asked={stage === "requested"} {errors} />
    </Card>
    <NewGigAfter
      {stage}
      {answerDays}
      {first}
      {errors}
      bind:weeks
      bind:answerBy={() => answerBy, (chosen) => (chosenAnswerBy = chosen)}
    />
  </div>

  <div class="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
    <NewGigSummary
      {stage}
      type={gigType(to)}
      dayOpen={openFestivalDay({ stage, to })}
      {count}
      request={mayBeAnnounced(draft, todayIso()) ? request : null}
      {answerBy}
    />
  </div>

  <div class="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-2">
    {#if errors._}
      <Message tone="danger">{errors._}</Message>
    {/if}
    <SaveFailed {failure} />
    <div class="flex flex-wrap justify-end gap-2">
      {#if cancelHref}
        <Button href={cancelHref}>{$content.cancel}</Button>
      {/if}
      <Button type="submit" variant="primary" loading={pending}>
        {#if stage === "requested"}
          {$content.createRequests({ count: Math.max(1, count) })}
        {:else if stage === "pending"}
          {$content.createOffers({ count: Math.max(1, count) })}
        {:else}
          {$content.create}
        {/if}
      </Button>
    </div>
  </div>
</form>
