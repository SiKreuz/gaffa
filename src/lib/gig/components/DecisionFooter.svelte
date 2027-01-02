<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { BookingOption } from "#lib/booking/booking.types.js";
  import ConfirmOfferDialog from "#lib/booking/components/ConfirmOfferDialog.svelte";
  import type { AnswerReminderSchedule } from "#lib/discord/discord.types.js";
  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { MemberRsvp } from "#lib/rsvp/roster.js";
  import type { Member } from "#lib/user/user.types.js";

  import { suggestion } from "../status";
  import CloseGigButton from "./CloseGigButton.svelte";
  import { statusChange } from "./statusChange";

  let {
    members,
    rsvps,
    answerReminder = null,
    canConfirm = true,
    date = "",
    otherOptions = [],
    engineerOpen = false,
  }: {
    members: Member[];
    rsvps: MemberRsvp[];
    answerReminder?: AnswerReminderSchedule | null;
    canConfirm?: boolean;
    date?: string;
    otherOptions?: BookingOption[];
    engineerOpen?: boolean;
  } = $props();

  const content = useIntlayer("DecisionFooter");
  const format = useFormat();

  let pending = $state(false);
  let confirming = $state(false);

  const next = $derived(suggestion(members, rsvps));
  const hint = $derived.by(() => {
    if (next.kind === "allIn") {
      return $content.allIn;
    }
    const names = format.list(next.names);
    if (next.kind === "waiting") {
      return $content.waiting({ names });
    }
    return next.names.length === 1 ? $content.outOne({ names }) : $content.outMany({ names });
  });
</script>

{#snippet confirm()}
  {#if canConfirm && otherOptions.length > 0}
    <Button
      variant={next.kind === "allIn" ? "primary" : "subtle"}
      size="md"
      onclick={() => (confirming = true)}
    >
      {next.kind === "allIn" ? $content.confirmGig : $content.confirm}
    </Button>
    <ConfirmOfferDialog bind:open={confirming} {date} options={otherOptions} {engineerOpen} />
  {:else if canConfirm}
    <form
      method="POST"
      action="?/confirm"
      {@attach enhance(statusChange((busy) => (pending = busy)))}
    >
      <Button
        type="submit"
        variant={next.kind === "allIn" ? "primary" : "subtle"}
        size="md"
        disabled={pending}
        aria-busy={pending}
      >
        {next.kind === "allIn" ? $content.confirmGig : $content.confirm}
      </Button>
    </form>
  {/if}
{/snippet}

<div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
  <p class={["text-sm", next.kind === "out" ? "text-danger" : "text-muted"]}>
    {hint}
    {#if answerReminder}
      <span class="text-muted">
        {answerReminder.kind === "sent"
          ? $content.reminderSent({ date: format.date(answerReminder.on) })
          : $content.reminderPlanned({ date: format.date(answerReminder.on) })}
      </span>
    {/if}
    {#if canConfirm && engineerOpen}
      <span class="block text-warning">{$content.withoutEngineer}</span>
    {/if}
  </p>
  <div class="flex flex-wrap gap-2">
    {#if next.kind === "out"}
      {@render confirm()}
      <CloseGigButton kind="decline" emphasis />
    {:else}
      <CloseGigButton kind="decline" />
      {@render confirm()}
    {/if}
  </div>
</div>
