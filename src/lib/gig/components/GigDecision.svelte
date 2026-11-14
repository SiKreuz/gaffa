<script lang="ts">
  import type { AnswerReminderSchedule } from "#lib/discord/discord.types.js";
  import type { GigStatus } from "#lib/enums.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import type { GigClosure, GigRsvp } from "../gig.types";
  import ClosedBanner from "./ClosedBanner.svelte";
  import DecisionFooter from "./DecisionFooter.svelte";
  import RsvpBlock from "./RsvpBlock.svelte";

  let {
    status,
    closure,
    members,
    rsvps,
    userId,
    rsvpError,
    answerBy = null,
    answerReminder = null,
  }: {
    status: GigStatus;
    closure: GigClosure | null;
    members: Member[];
    rsvps: GigRsvp[];
    userId: string | undefined;
    rsvpError?: string;
    answerBy?: string | null;
    answerReminder?: AnswerReminderSchedule | null;
  } = $props();
</script>

{#snippet decision(answers: GigRsvp[])}
  <DecisionFooter {members} rsvps={answers} {answerReminder} />
{/snippet}

{#if status === "declined" || status === "cancelled"}
  <ClosedBanner {status} {closure} />
{:else if userId}
  <RsvpBlock
    {members}
    {rsvps}
    {userId}
    error={rsvpError}
    answerBy={status === "pending" ? answerBy : null}
    footer={status === "pending" && allowed("edit") ? decision : undefined}
  />
{/if}
