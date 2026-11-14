<script lang="ts">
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
  }: {
    status: GigStatus;
    closure: GigClosure | null;
    members: Member[];
    rsvps: GigRsvp[];
    userId: string | undefined;
    rsvpError?: string;
  } = $props();
</script>

{#snippet decision(answers: GigRsvp[])}
  <DecisionFooter {members} rsvps={answers} />
{/snippet}

{#if status === "declined" || status === "cancelled"}
  <ClosedBanner {status} {closure} />
{:else if userId}
  <RsvpBlock
    {members}
    {rsvps}
    {userId}
    error={rsvpError}
    footer={status === "pending" && allowed("edit") ? decision : undefined}
  />
{/if}
