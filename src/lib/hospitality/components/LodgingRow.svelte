<script lang="ts">
  import Avatar from "@gaffa/ui/Avatar.svelte";
  import { headingLevel } from "@gaffa/ui/headingLevel.js";
  import Link from "@gaffa/ui/Link.svelte";
  import { ExternalLink, MapPin, User } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { mapsSearchUrl } from "#lib/format.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  import { isFull, membersWithIds, openSlots, spotLabel } from "../accommodation";
  import type { Lodging } from "../hospitality.types";

  let {
    spot,
    position,
    members,
    actions,
  }: { spot: Lodging; position: number; members: Member[]; actions?: Snippet } = $props();

  const content = useIntlayer("LodgingRow");
  const heading = `h${headingLevel() + 1}`;

  const guests = $derived(membersWithIds(members, spot.guestIds));
  const label = $derived(
    spotLabel(spot, position, {
      type: (type) => $content.lodgingType[type].value,
      numbered: (number) => $content.numbered({ number }).value,
    }),
  );
  const free = $derived(openSlots(spot));
  const full = $derived(isFull(spot));
  const details = $derived(
    [
      spot.name && spot.type !== null ? $content.lodgingType[spot.type].value : "",
      spot.checkIn ? $content.arrival({ time: spot.checkIn }).value : "",
      spot.breakfast ? $content.withBreakfast.value : "",
      spot.paid ? $content.promoterPays.value : "",
      spot.notes,
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

<article class="@container">
  <div class="flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:gap-6">
    <div class="flex min-w-0 flex-1 flex-col gap-1.5">
      <svelte:element this={heading} class="text-sm font-semibold">{label}</svelte:element>
      {#if details}
        <p class="text-sm whitespace-pre-line text-muted">{details}</p>
      {/if}
      {#if spot.address || spot.contact || spot.link}
        <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {#if spot.address}
            <Link
              href={mapsSearchUrl(spot.address)}
              external
              variant="quiet"
              class="inline-flex items-center gap-1"
            >
              <MapPin class="size-3.5" />{spot.address}
            </Link>
          {/if}
          {#if spot.contact}
            <span class="inline-flex items-center gap-1">
              <User class="size-3.5 text-muted" />
              <span class="sr-only">{$content.contact}:</span>
              <span>{spot.contact}</span>
            </span>
          {/if}
          {#if spot.link}
            <Link href={spot.link} external variant="accent" class="inline-flex items-center gap-1">
              {$content.booking}<ExternalLink class="size-3" />
            </Link>
          {/if}
        </div>
      {/if}
      {#if guests.length > 0 || spot.beds !== null}
        <div class="flex items-center gap-2 pt-1">
          {#if guests.length > 0 || free > 0}
            <div class="flex">
              {#each guests as guest, index (guest.id)}
                <span class={["flex", index > 0 && "-ml-1"]}>
                  <MemberAvatar member={guest} ringed />
                </span>
              {/each}
              {#each { length: free }, index (index)}
                <span class={["flex", (guests.length > 0 || index > 0) && "-ml-1"]}>
                  <Avatar src={null} initials="" tone="open" ringed />
                </span>
              {/each}
            </div>
          {/if}
          {#if guests.length > 0}
            <span class="sr-only">
              {$content.sleepsHere({ names: guests.map((guest) => guest.name).join(", ") })}
            </span>
          {/if}
          <span class="text-xs text-muted tabular-nums">
            {#if spot.beds === null}
              {$content.guests({ count: guests.length })}
            {:else if full}
              {$content.placesFull({ taken: guests.length, beds: spot.beds })}
            {:else}
              {$content.places({ taken: guests.length, beds: spot.beds })}
            {/if}
          </span>
        </div>
      {/if}
    </div>
    {#if actions}
      <div class="@lg:shrink-0">{@render actions()}</div>
    {/if}
  </div>
</article>
