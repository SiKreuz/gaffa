<script lang="ts">
  import { resolve } from "$app/paths";
  import { Eye, Pencil, Printer, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DiscordStatus from "#lib/discord/components/DiscordStatus.svelte";
  import { reminderStatus } from "#lib/discord/reminder.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import type { GigBasics, GigRsvp } from "../gig.types";
  import GigMetaLine from "./GigMetaLine.svelte";
  import RsvpBlock from "./RsvpBlock.svelte";

  let {
    id,
    basics,
    venue,
    tourLeg,
    today,
    members,
    rsvps,
    userId,
    editing,
    onedit,
    announcedAt = null,
    discordConfigured = false,
    discordError,
  }: {
    id: string;
    basics: GigBasics;
    venue: Venue | null;
    tourLeg: TourLeg | null;
    today: string;
    members: Member[];
    rsvps: GigRsvp[];
    userId: string | undefined;
    editing: boolean;
    onedit: () => void;
    announcedAt?: Date | null;
    discordConfigured?: boolean;
    discordError?: string;
  } = $props();

  const reminder = $derived(
    discordConfigured ? reminderStatus({ ...basics, announcedAt }, new Date()) : null,
  );

  const content = useIntlayer("GigHeader");
  const locale = useLocale();

  const dateTile = $derived.by(() => {
    const parts = new Intl.DateTimeFormat(intlLocale(locale.current), {
      weekday: "short",
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    }).formatToParts(new Date(`${basics.date}T00:00:00Z`));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((entry) => entry.type === type)?.value.replaceAll(".", "") ?? "";
    return [part("weekday"), part("day"), part("month")];
  });
</script>

<div class="flex flex-col gap-4">
  <div class="flex flex-wrap items-start gap-4">
    <div
      class="hidden w-20 shrink-0 flex-col items-center rounded-2xl bg-accent-soft py-2 text-accent sm:flex"
      aria-hidden="true"
    >
      <span class="text-xs font-semibold uppercase">{dateTile[0]}</span>
      <span class="text-3xl leading-none font-bold">{dateTile[1]}</span>
      <span class="text-xs font-semibold uppercase">{dateTile[2]}</span>
    </div>
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <GigMetaLine {basics} {today} />
      <h1 class="text-3xl font-bold tracking-tight">{basics.title}</h1>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
        {#if venue}
          <span>{venue.name}{venue.city ? `, ${venue.city}` : ""}</span>
        {/if}
        {#if tourLeg}
          <a
            href={resolve("/tours/[id]", { id: tourLeg.tour.id })}
            class="flex items-center gap-1 text-sm text-accent hover:underline"
          >
            <Route class="size-3.5" aria-hidden="true" />{tourLeg.tour.name}
          </a>
        {/if}
      </div>
      {#if reminder}
        <DiscordStatus status={reminder} error={discordError} />
      {/if}
    </div>
    <div class="order-first flex w-full items-center justify-end gap-2 sm:order-none sm:w-auto">
      {#if !allowed("edit")}
        <span class="chip bg-surface-2 text-muted"
          ><Eye class="size-3.5" aria-hidden="true" /> {$content.readOnly}</span
        >
      {/if}
      <a
        href={resolve("/gigs/[id]/daysheet", { id })}
        class="btn h-9 bg-surface-2 px-3 hover:bg-border"
        aria-label={$content.daysheet}
      >
        <Printer class="size-3.5" aria-hidden="true" />
        <span class="hidden sm:inline">{$content.daysheet}</span>
      </a>
      {#if !editing && allowed("edit")}
        <button
          type="button"
          class="btn h-9 bg-surface-2 px-3 hover:bg-border"
          aria-label={$content.editGig}
          onclick={onedit}
        >
          <Pencil class="size-3.5" aria-hidden="true" />
          <span class="hidden sm:inline">{$content.editGig}</span>
        </button>
      {/if}
    </div>
  </div>
  {#if userId}
    <RsvpBlock {members} {rsvps} {userId} />
  {/if}
</div>
