<script lang="ts">
  import Message from "@gaffa/ui/Message.svelte";
  import { BedDouble, TriangleAlert } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { GigRsvp } from "#lib/gig/gig.types.js";
  import { rsvpSummary } from "#lib/rsvp/roster.js";
  import type { Member } from "#lib/user/user.types.js";

  import { bedCount, membersWithIds, spotLabel, spotOf, unplacedMembers } from "../accommodation";
  import type { SpotLabels } from "../accommodation";
  import type { GigAccommodation } from "../hospitality.types";
  import AccommodationForm from "./AccommodationForm.svelte";
  import LodgingRow from "./LodgingRow.svelte";

  let {
    accommodation,
    rsvps,
    members,
    userId,
    errors,
    editing = $bindable(false),
  }: {
    accommodation: GigAccommodation;
    rsvps: GigRsvp[];
    members: Member[];
    userId?: string;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("AccommodationSection");

  const labels: SpotLabels = {
    type: (type) => $content.lodgingType[type].value,
    numbered: (number) => $content.numbered({ number }).value,
  };

  const spots = $derived(accommodation.spots);
  const unplaced = $derived(membersWithIds(members, unplacedMembers(accommodation, rsvps)));
  const mySpot = $derived(userId === undefined ? undefined : spotOf(accommodation, userId));
  const coming = $derived(rsvpSummary(members, rsvps).yes);
  const beds = $derived(bedCount(accommodation));
  const metaLine = $derived(
    [
      $content.spotCount({ count: spots.length }).value,
      beds > 0 ? $content.bedCount({ count: beds }).value : "",
      coming > 0 ? $content.peopleCount({ count: coming }).value : "",
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

<Section
  id="accommodation"
  title={$content.title}
  icon={BedDouble}
  action="?/accommodation"
  bind:editing
>
  {#snippet meta()}
    {#if !accommodation.notNeeded && spots.length > 1}{metaLine}{/if}
  {/snippet}
  {#snippet summary()}
    {#if accommodation.notNeeded}
      <p class="text-sm text-muted">{$content.notNeeded}</p>
    {:else}
      <div class="flex flex-col gap-4">
        {#if mySpot && spots.length > 1}
          <p class="text-sm font-medium">
            {$content.mySpot({ spot: spotLabel(mySpot, spots.indexOf(mySpot), labels) })}
          </p>
        {/if}
        <ul class="flex flex-col divide-y divide-border">
          {#each spots as spot, position (spot.id)}
            <li class="py-3 first:pt-0 last:pb-0">
              <LodgingRow {spot} {position} {members} />
            </li>
          {/each}
        </ul>
        {#if unplaced.length > 0}
          <Message tone="warning" live={false}>
            <TriangleAlert />
            {$content.unplaced({ names: unplaced.map((member) => member.name).join(", ") })}
          </Message>
        {:else if coming > 0 && spots.length > 0}
          <p class="text-sm text-success">{$content.everyonePlaced}</p>
        {/if}
      </div>
    {/if}
  {/snippet}
  {#snippet form()}
    <AccommodationForm {accommodation} {rsvps} {members} {errors} />
  {/snippet}
</Section>
