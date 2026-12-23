<script lang="ts">
  import Message from "@gaffa/ui/Message.svelte";
  import { BedDouble, TriangleAlert } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { UserId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import {
    bedCount,
    guestCandidates,
    membersWithIds,
    otherSpotLabels,
    sleepChoice,
    spotLabel,
    spotOf,
    unplacedMembers,
  } from "../accommodation";
  import type { SpotLabels } from "../accommodation";
  import type { GigAccommodation } from "../hospitality.types";
  import AccommodationForm from "./AccommodationForm.svelte";
  import GuestAssign from "./GuestAssign.svelte";
  import LodgingRow from "./LodgingRow.svelte";
  import SleepHere from "./SleepHere.svelte";

  let {
    accommodation,
    coming,
    members,
    userId,
    errors,
    editing = $bindable(false),
  }: {
    accommodation: GigAccommodation;
    coming: UserId[];
    members: Member[];
    userId?: UserId;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("AccommodationSection");

  const labels: SpotLabels = {
    type: (type) => $content.lodgingType[type].value,
    numbered: (number) => $content.numbered({ number }).value,
  };

  const spots = $derived(accommodation.spots);
  const unplaced = $derived(membersWithIds(members, unplacedMembers(accommodation, coming)));
  const mySpot = $derived(userId === undefined ? undefined : spotOf(accommodation, userId));
  const comingCount = $derived(membersWithIds(members, coming).length);
  const beds = $derived(bedCount(accommodation));
  const candidates = $derived(guestCandidates(members, coming, spots));
  const label = (spot: { name: string; type: string | null }, position: number) =>
    spotLabel(spot, position, labels);
  const metaLine = $derived(
    [
      $content.spotCount({ count: spots.length }).value,
      beds > 0 ? $content.bedCount({ count: beds }).value : "",
      comingCount > 0 ? $content.peopleCount({ count: comingCount }).value : "",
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
            {$content.mySpot({ spot: label(mySpot, spots.indexOf(mySpot)) })}
          </p>
        {/if}
        <ul class="-mx-3 flex flex-col gap-1">
          {#each spots as spot, position (spot.id)}
            {const mine = $derived(spot === mySpot)}
            <li class={["rounded-lg p-3", mine && "bg-accent-soft"]}>
              <LodgingRow {spot} {position} {members}>
                {#snippet actions()}
                  <div class="flex items-center justify-end gap-2">
                    {#if userId !== undefined}
                      <SleepHere
                        lodgingId={spot.id}
                        spot={label(spot, position)}
                        choice={sleepChoice(accommodation, spot, userId)}
                      />
                    {/if}
                    {#if allowed("logistics")}
                      <GuestAssign
                        lodgingId={spot.id}
                        spot={label(spot, position)}
                        {candidates}
                        guestIds={spot.guestIds}
                        elsewhere={otherSpotLabels(spots, position, label)}
                      />
                    {/if}
                  </div>
                {/snippet}
              </LodgingRow>
            </li>
          {/each}
        </ul>
        {#if errors._}<Message tone="danger">{errors._}</Message>{/if}
        {#if unplaced.length > 0}
          <Message tone="warning" live={false}>
            <TriangleAlert />
            {$content.unplaced({ names: unplaced.map((member) => member.name).join(", ") })}
          </Message>
        {:else if comingCount > 0 && spots.length > 0}
          <p class="text-sm text-success">{$content.everyonePlaced}</p>
        {/if}
      </div>
    {/if}
  {/snippet}
  {#snippet form()}
    <AccommodationForm
      {accommodation}
      {coming}
      {members}
      onlyGuest={allowed("logistics") ? undefined : userId}
      {errors}
    />
  {/snippet}
</Section>
