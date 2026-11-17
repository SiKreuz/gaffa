<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import { headingLevel } from "@gaffa/ui/headingLevel.js";
  import Link from "@gaffa/ui/Link.svelte";
  import { ExternalLink, MapPin, User } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { mapsSearchUrl } from "#lib/format.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  import { membersWithIds, spotLabel } from "../accommodation";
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
  const details = $derived(
    [
      spot.checkIn ? $content.arrival({ time: spot.checkIn }).value : "",
      spot.breakfast ? $content.withBreakfast.value : "",
      spot.paid ? $content.promoterPays.value : "",
      spot.notes,
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

<article class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
  <div class="flex min-w-0 flex-1 basis-64 flex-col gap-1.5">
    <div class="flex flex-wrap items-center gap-2">
      <svelte:element this={heading} class="text-sm font-semibold">{label}</svelte:element>
      {#if spot.name && spot.type !== null}
        <Badge tone="neutral">{$content.lodgingType[spot.type]}</Badge>
      {/if}
    </div>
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
    {#if details}
      <p class="text-sm whitespace-pre-line text-muted">{details}</p>
    {/if}
  </div>
  {#if guests.length > 0 || spot.beds !== null || actions}
    <div class="flex flex-col items-end gap-2">
      <div class="flex items-center gap-2">
        {#if guests.length > 0}
          <div class="flex">
            {#each guests as guest, index (guest.id)}
              <span class={["flex", index > 0 && "-ml-1"]}>
                <MemberAvatar member={guest} ringed />
              </span>
            {/each}
          </div>
          <span class="sr-only">
            {$content.sleepsHere({ names: guests.map((guest) => guest.name).join(", ") })}
          </span>
        {/if}
        <span class="text-xs text-muted tabular-nums">
          {spot.beds === null
            ? $content.guests({ count: guests.length })
            : $content.places({ taken: guests.length, beds: spot.beds })}
        </span>
      </div>
      {@render actions?.()}
    </div>
  {/if}
</article>
