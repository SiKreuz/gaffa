<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gigorga/ui/Breadcrumbs.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DiscordRequestStatus from "#lib/discord/components/DiscordRequestStatus.svelte";
  import DiscordStatus from "#lib/discord/components/DiscordStatus.svelte";
  import { reminderStatus } from "#lib/discord/reminder.js";
  import type { InvoiceStatus } from "#lib/enums.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import type { TourLeg } from "#lib/tour/tour.types.js";
  import type { Member } from "#lib/user/user.types.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  import type { GigBasics, GigClosure, GigRsvp } from "../gig.types";
  import GigActions from "./GigActions.svelte";
  import GigDecision from "./GigDecision.svelte";
  import GigMetaLine from "./GigMetaLine.svelte";

  let {
    id,
    basics,
    invoiceStatus,
    closure,
    venue,
    tourLeg,
    today,
    members,
    rsvps,
    userId,
    editing,
    onedit,
    announcedAt = null,
    discordReminderDays = null,
    answerReminder = null,
    discordError,
    requestAnnouncedAt = null,
    discordRequestPing = false,
    requestError,
    statusError,
    rsvpError,
    answerByError,
  }: {
    id: string;
    basics: GigBasics;
    invoiceStatus: InvoiceStatus;
    closure: GigClosure | null;
    venue: Venue | null;
    tourLeg: TourLeg | null;
    today: string;
    members: Member[];
    rsvps: GigRsvp[];
    userId: string | undefined;
    editing: boolean;
    onedit: () => void;
    announcedAt?: Date | null;
    discordReminderDays?: number | null;
    answerReminder?: { kind: "planned" | "sent"; on: string } | null;
    discordError?: string;
    requestAnnouncedAt?: Date | null;
    discordRequestPing?: boolean;
    requestError?: string;
    statusError?: string;
    rsvpError?: string;
    answerByError?: string;
  } = $props();

  const reminder = $derived(
    discordReminderDays === null
      ? null
      : reminderStatus({ ...basics, announcedAt }, new Date(), discordReminderDays),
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
  <Breadcrumbs
    label={$content.breadcrumbs}
    items={[{ label: $content.gigs, href: resolve("/") }]}
    current={basics.title}
  />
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
      <GigMetaLine {basics} {invoiceStatus} {today} />
      <PageTitle>{basics.title}</PageTitle>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
        {#if venue}
          <span>{venue.name}{venue.city ? `, ${venue.city}` : ""}</span>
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
      </div>
      {#if reminder}
        <DiscordStatus status={reminder} error={discordError} />
      {/if}
      <DiscordRequestStatus
        gigStatus={basics.status}
        {requestAnnouncedAt}
        connected={discordReminderDays !== null}
        requestPing={discordRequestPing}
        error={requestError}
      />
    </div>
    <GigActions {id} {basics} {today} {editing} {onedit} />
  </div>
  {#if statusError}
    <Message tone="danger">{statusError}</Message>
  {/if}
  <GigDecision
    status={basics.status}
    {closure}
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
