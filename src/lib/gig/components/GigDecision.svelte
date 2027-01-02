<script lang="ts">
  import type { ComponentProps } from "svelte";

  import type { BookingOption } from "#lib/booking/booking.types.js";
  import type { AnswerReminderSchedule } from "#lib/discord/discord.types.js";
  import type { GigStatus, RequestOutcome } from "#lib/enums.js";
  import type { UserId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import type { GigClosure, GigRsvp } from "../gig.types";
  import { requestState } from "../status";
  import ClosedBanner from "./ClosedBanner.svelte";
  import DecisionFooter from "./DecisionFooter.svelte";
  import RequestBanner from "./RequestBanner.svelte";
  import RsvpBlock from "./RsvpBlock.svelte";

  let {
    status,
    closure,
    members,
    rsvps,
    userId,
    date,
    today,
    rsvpError,
    answerByError,
    answerBy = null,
    answerReminder = null,
    outcome = null,
    asked = "venue",
    otherOptions = [],
    engineerOpen = false,
  }: {
    status: GigStatus;
    closure: GigClosure | null;
    members: Member[];
    rsvps: GigRsvp[];
    userId: UserId | undefined;
    date: string;
    today: string;
    rsvpError?: string;
    answerByError?: string;
    answerBy?: string | null;
    answerReminder?: AnswerReminderSchedule | null;
    outcome?: RequestOutcome | null;
    asked?: ComponentProps<typeof ClosedBanner>["asked"];
    otherOptions?: BookingOption[];
    engineerOpen?: boolean;
  } = $props();

  const request = $derived(requestState({ status, date, answerBy }, today));
  let editingAnswerBy = $state(false);
</script>

{#snippet decision(answers: GigRsvp[])}
  <DecisionFooter
    {members}
    rsvps={answers}
    {answerReminder}
    canConfirm={request?.kind !== "undecided"}
    {date}
    {otherOptions}
    {engineerOpen}
  />
{/snippet}

{#if status === "declined" || status === "cancelled"}
  <ClosedBanner {status} {closure} {outcome} {asked} />
{:else if userId}
  {#if request && request.kind !== "open"}
    <RequestBanner {request} onmove={() => (editingAnswerBy = true)} />
  {/if}
  <RsvpBlock
    {members}
    {rsvps}
    {userId}
    error={rsvpError}
    answerBy={status === "pending" ? answerBy : null}
    request={status === "pending" && request?.kind !== "undecided"
      ? { gigDate: date, today, error: answerByError }
      : null}
    bind:editingAnswerBy
    footer={status === "pending" && allowed("edit") ? decision : undefined}
  />
{/if}
