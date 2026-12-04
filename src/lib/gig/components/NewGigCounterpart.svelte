<script lang="ts">
  import { invalidateAll } from "$app/navigation";
  import Card from "@gaffa/ui/Card.svelte";

  import type { ActRef } from "#lib/act/act.types.js";
  import RequestCounterpart from "#lib/booking/components/RequestCounterpart.svelte";
  import RequestTargetSwitch from "#lib/booking/components/RequestTargetSwitch.svelte";
  import type { ContactSummary } from "#lib/contact/contact.types.js";
  import type { RequestTarget } from "#lib/enums.js";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import type { ActId, FestivalId, VenueId } from "#lib/ids.js";
  import type { Created } from "#lib/quickCreate.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import type { NewGigStage } from "../newGig.schema";

  let {
    stage,
    venues,
    acts,
    festivals,
    contacts,
    errors,
    to = $bindable("venue"),
    venueId = $bindable(null),
    actId = $bindable(null),
    festivalId = $bindable(null),
    createdActs = $bindable([]),
    createdVenues = $bindable([]),
  }: {
    stage: NewGigStage;
    venues: VenueSummary[];
    acts: ActRef[];
    festivals: FestivalSummary[];
    contacts: ContactSummary[];
    errors: Record<string, string>;
    to?: RequestTarget;
    venueId?: VenueId | null;
    actId?: ActId | null;
    festivalId?: FestivalId | null;
    createdActs?: Created<ActId>[];
    createdVenues?: Created<VenueId>[];
  } = $props();
</script>

<Card padding="lg" class="flex flex-col gap-4">
  <RequestTargetSwitch bind:to />
  <RequestCounterpart
    {to}
    {stage}
    {venues}
    {acts}
    {festivals}
    {contacts}
    {errors}
    bind:venueId
    bind:actId
    bind:festivalId
    onactcreated={(created: Created<ActId>) => createdActs.push(created)}
    {createdVenues}
    onvenuecreated={(created: Created<VenueId>) => createdVenues.push(created)}
    onfestivalcreated={() => invalidateAll()}
  />
</Card>
