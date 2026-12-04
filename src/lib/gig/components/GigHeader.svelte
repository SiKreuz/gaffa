<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gaffa/ui/Breadcrumbs.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Route } from "@lucide/svelte";
  import type { ComponentProps, Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DiscordRequestStatus from "#lib/discord/components/DiscordRequestStatus.svelte";
  import DiscordStatus from "#lib/discord/components/DiscordStatus.svelte";
  import { reminderStatus } from "#lib/discord/reminder.js";
  import type { ReminderTiming } from "#lib/discord/reminder.js";
  import type { RequestOutcome } from "#lib/enums.js";
  import type { FestivalId, GigId, UserId } from "#lib/ids.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import type { Member } from "#lib/user/user.types.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import type { GigBasics, GigClosure, GigDetail, GigRsvp } from "../gig.types";
  import GigActions from "./GigActions.svelte";
  import GigDateTile from "./GigDateTile.svelte";
  import GigDecision from "./GigDecision.svelte";
  import GigMetaLine from "./GigMetaLine.svelte";

  let {
    id,
    basics,
    settled,
    closure,
    outcome = null,
    otherOptions = [],
    venue,
    headliner = null,
    festival = null,
    asked = "venue",
    tourLeg,
    today,
    members,
    rsvps,
    userId,
    editing,
    onedit,
    announcedAt = null,
    discordReminder = null,
    answerReminder = null,
    discordError,
    requestAnnouncedAt = null,
    discordRequestPing = false,
    requestError,
    statusError,
    rsvpError,
    answerByError,
    tasks,
    pager,
    withDecision = true,
  }: {
    id: GigId;
    basics: GigBasics;
    settled: boolean;
    closure: GigClosure | null;
    outcome?: RequestOutcome | null;
    otherOptions?: ComponentProps<typeof GigDecision>["otherOptions"];
    venue: Venue | null;
    headliner?: GigDetail["headliner"];
    festival?: { id: FestivalId; name: string } | null;
    asked?: ComponentProps<typeof GigDecision>["asked"];
    tourLeg: TourLeg | null;
    today: string;
    members: Member[];
    rsvps: GigRsvp[];
    userId: UserId | undefined;
    editing: boolean;
    onedit: () => void;
    announcedAt?: Date | null;
    discordReminder?: ReminderTiming | null;
    answerReminder?: { kind: "planned" | "sent"; on: string } | null;
    discordError?: string;
    requestAnnouncedAt?: Date | null;
    discordRequestPing?: boolean;
    requestError?: string;
    statusError?: string;
    rsvpError?: string;
    answerByError?: string;
    tasks?: Snippet;
    pager?: Snippet;
    withDecision?: boolean;
  } = $props();

  const reminder = $derived(
    discordReminder === null
      ? null
      : reminderStatus({ ...basics, announcedAt }, new Date(), discordReminder),
  );

  const content = useIntlayer("GigHeader");
</script>

<div class="flex flex-col gap-4">
  <div class="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-4">
    <Breadcrumbs
      label={$content.breadcrumbs}
      items={[{ label: $content.gigs, href: resolve("/") }]}
      current={basics.title}
      class="hidden min-w-0 flex-1 md:block"
    />
    {@render pager?.()}
    <GigActions {id} {basics} {today} {editing} {onedit} />
  </div>
  <div class="flex flex-wrap items-start gap-4">
    <GigDateTile date={basics.date} />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <GigMetaLine {basics} {settled} {today} />
      <PageTitle>{basics.title}</PageTitle>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
        {#if headliner && !basics.title.includes(headliner.name)}
          <span>
            {$content.supportFor}
            <Link href={resolve("/acts/[id]", { id: headliner.id })}>{headliner.name}</Link>
          </span>
        {/if}
        {#if festival}
          <span>
            {$content.atFestival}
            <Link href={resolve("/festivals/[id]", { id: festival.id })}>{festival.name}</Link>
          </span>
        {/if}
        {#if venue}
          <span>{venue.name}{venue.city ? `, ${venue.city}` : ""}</span>
        {:else if headliner}
          <span>{$content.venueOpen}</span>
        {/if}
        {#if tourLeg}
          <Link
            href={resolve("/tours/[id]", { id: tourLeg.tour.id })}
            variant="accent"
            class="flex items-center gap-1 text-sm"
          >
            <Route class="size-3.5" aria-hidden="true" />{tourLeg.tour.name}
          </Link>
        {/if}
        {@render tasks?.()}
      </div>
      {#if reminder && discordReminder}
        <DiscordStatus status={reminder} time={discordReminder.time} error={discordError} />
      {/if}
      <DiscordRequestStatus
        gigStatus={basics.status}
        {requestAnnouncedAt}
        connected={discordReminder !== null}
        requestPing={discordRequestPing}
        error={requestError}
      />
    </div>
  </div>
  {#if statusError}
    <Message tone="danger">{statusError}</Message>
  {/if}
  {#if withDecision}
    <div>
      <GigDecision
        status={basics.status}
        {closure}
        {outcome}
        {asked}
        {otherOptions}
        {members}
        {rsvps}
        {userId}
        date={basics.date}
        {today}
        {rsvpError}
        {answerByError}
        answerBy={basics.answerBy}
        {answerReminder}
      />
    </div>
  {/if}
</div>
