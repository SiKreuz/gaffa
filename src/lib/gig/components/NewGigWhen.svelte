<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActRef } from "#lib/act/act.types.js";
  import { newDateRow, pickedName } from "#lib/booking/booking.js";
  import type { RequestDate } from "#lib/booking/booking.schema.js";
  import type { BookingOption } from "#lib/booking/booking.types.js";
  import RequestDates from "#lib/booking/components/RequestDates.svelte";
  import type { RequestTarget } from "#lib/enums.js";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import type { ActId, TourId, VenueId } from "#lib/ids.js";
  import type { Created } from "#lib/quickCreate.js";
  import TourPicker from "#lib/tour/components/TourPicker.svelte";
  import type { Tour } from "#lib/tour/tour.types.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import type { NewGigStage } from "../newGig.schema";
  import FestivalDays from "./FestivalDays.svelte";

  let {
    stage,
    to,
    festival,
    acts,
    actId,
    options,
    venues,
    tours,
    errors,
    createdActs = [],
    createdVenues = $bindable([]),
    dates = $bindable([newDateRow()]),
    days = $bindable([]),
    tourId = $bindable(null),
  }: {
    stage: NewGigStage;
    to: RequestTarget;
    festival: FestivalSummary | undefined;
    acts: ActRef[];
    actId: ActId | null;
    options: BookingOption[];
    venues: VenueSummary[];
    tours: Tour[];
    errors: Record<string, string>;
    createdActs?: Created<ActId>[];
    createdVenues?: Created<VenueId>[];
    dates?: RequestDate[];
    days?: string[];
    tourId?: TourId | null;
  } = $props();

  const content = useIntlayer("NewGigWhen");
  const band = $derived(pickedName(acts, createdActs, actId) ?? $content.band.value);
</script>

<Card as="section" padding="lg" class="flex flex-col gap-4">
  <h2 class="text-base font-semibold">{$content.when}</h2>
  {#if to !== "festival"}
    <RequestDates
      {options}
      {venues}
      {stage}
      created={createdVenues}
      oncreated={(created: Created<VenueId>) => createdVenues.push(created)}
      error={errors.dates}
      support={to === "act"}
      bind:dates
    />
  {:else if stage !== "requested"}
    <FestivalDays {festival} {stage} bind:days error={errors.dates} />
  {/if}
  {#if stage === "confirmed"}
    <p class="text-xs text-muted">{$content.pastHint}</p>
  {/if}
  <div class="grid gap-4 sm:grid-cols-2">
    <Field
      label={$content.name}
      error={errors.title}
      hint={to === "act" ? $content.nameHint.act({ band }) : $content.nameHint[to]}
    >
      <Input name="title" maxlength={200} />
    </Field>
    {#if stage !== "requested"}
      <Field label={$content.tour} error={errors.tourId} hint={$content.optional}>
        <TourPicker {tours} name="tourId" bind:value={tourId} />
      </Field>
    {/if}
  </div>
</Card>
