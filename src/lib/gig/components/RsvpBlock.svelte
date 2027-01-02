<script lang="ts">
  import { page } from "$app/state";
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { Check, Pencil, X } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { RsvpAnswer } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import RsvpAvatars from "#lib/rsvp/components/RsvpAvatars.svelte";
  import { answerOf, rsvpRoster } from "#lib/rsvp/roster.js";
  import { memberAnswers } from "#lib/rsvp/rsvp.schema.js";
  import type { MemberAnswer } from "#lib/rsvp/rsvp.schema.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import type { GigRsvp } from "../gig.types";
  import { withAnswer } from "../rsvp";
  import AnswerByForm from "./AnswerByForm.svelte";

  let {
    members,
    rsvps,
    userId,
    footer,
    error,
    answerBy = null,
    request = null,
    editingAnswerBy = $bindable(false),
  }: {
    members: Member[];
    rsvps: GigRsvp[];
    userId: UserId;
    footer?: Snippet<[GigRsvp[]]>;
    error?: string;
    answerBy?: string | null;
    request?: { gigDate: string; today: string; error?: string } | null;
    editingAnswerBy?: boolean;
  } = $props();

  const content = useIntlayer("RsvpBlock");
  const format = useFormat();

  let answers = $derived(rsvps);
  let editing = $state(false);
  let returnFocus = false;
  const mine = $derived(answerOf(answers, userId));
  const roster = $derived(rsvpRoster(members, answers));
  const choices: { answer: RsvpAnswer; icon: typeof Check }[] = [
    { answer: "yes", icon: Check },
    { answer: "no", icon: X },
  ];

  function isMemberAnswer(value: FormDataEntryValue | null): value is MemberAnswer {
    return memberAnswers.some((answer) => answer === value);
  }

  let returnFocusToChange = false;

  function closeAnswerBy() {
    returnFocusToChange = true;
    editingAnswerBy = false;
  }

  function focusChangeOnReturn(button: HTMLElement) {
    if (returnFocusToChange) {
      returnFocusToChange = false;
      button.focus();
    }
  }

  function finishEditing() {
    returnFocus = true;
    editing = false;
  }

  function focusOnReturn(button: HTMLElement) {
    if (returnFocus) {
      returnFocus = false;
      button.focus();
    }
  }
</script>

<section aria-labelledby="rsvp" class="flex flex-col gap-3 rounded-2xl bg-surface p-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-col">
      <h2 id="rsvp" class="font-semibold">{$content.heading}</h2>
      {#if answerBy || (request && allowed("edit") && !editingAnswerBy)}
        <p class="text-sm text-muted">
          {#if answerBy}
            {$content.answerBy({ date: format.date(answerBy) })}
          {/if}
          {#if request && allowed("edit") && !editingAnswerBy}
            <Button
              {@attach focusChangeOnReturn}
              variant="subtle"
              size="xs"
              class={answerBy ? "ml-1" : undefined}
              aria-label={answerBy ? $content.changeAnswerBy : undefined}
              onclick={() => (editingAnswerBy = true)}
            >
              <Pencil />
              {answerBy ? $content.change : $content.setAnswerBy}
            </Button>
          {/if}
        </p>
      {/if}
    </div>
    {#if editing}
      <Button size="md" onclick={finishEditing}>{$content.done}</Button>
    {:else}
      <form
        method="POST"
        action="?/rsvp"
        class="flex gap-2"
        {@attach enhance(
          ({ formData }) => {
            const answer = formData.get("answer");
            if (answer === "yes" || answer === "no") {
              answers = withAnswer(answers, { userId, answer });
            }
            return async ({ result, update }) => {
              await update({ reset: false });
              if (result.type !== "success") {
                answers = rsvps;
              }
            };
          },
          { repeat: true },
        )}
      >
        {#each choices as { answer, icon: Icon } (answer)}
          <Button
            type="submit"
            name="answer"
            value={answer}
            aria-pressed={mine === answer}
            variant="toggle"
            tone={answer === "yes" ? "success" : "danger"}
            size="md"
          >
            <Icon />
            {$content.rsvpAnswer[answer]}
          </Button>
        {/each}
      </form>
    {/if}
  </div>
  {#if request && editingAnswerBy}
    <AnswerByForm
      {answerBy}
      gigDate={request.gigDate}
      today={request.today}
      error={request.error}
      onclose={closeAnswerBy}
    />
  {/if}
  {#if editing}
    <ul aria-label={$content.answers} class="flex flex-col divide-y divide-border">
      {#each roster as member (member.id)}
        <li class="flex flex-wrap items-center justify-between gap-2 py-2">
          <span class="flex min-w-0 flex-col">
            <span class="font-medium">{member.name}</span>
            {#if member.answeredBy}
              <span class="text-xs text-muted">
                {$content.answeredBy({ name: member.answeredBy })}
              </span>
            {/if}
          </span>
          <form
            method="POST"
            action="?/memberRsvp"
            {@attach enhance(
              ({ formData }) => {
                const answer = formData.get("answer");
                if (isMemberAnswer(answer)) {
                  const answeredBy = member.id === userId ? null : (page.data.user?.name ?? null);
                  answers = withAnswer(answers, { userId: member.id, answer, answeredBy });
                }
                return async ({ result, update }) => {
                  await update({ reset: false });
                  if (result.type !== "success") {
                    answers = rsvps;
                  }
                };
              },
              { repeat: true },
            )}
          >
            <input type="hidden" name="userId" value={member.id} />
            <SegmentedControl label={member.name}>
              {#each memberAnswers as answer (answer)}
                <SegmentedItem
                  type="submit"
                  name="answer"
                  value={answer}
                  active={(member.answer ?? "open") === answer}
                >
                  {answer === "open" ? $content.openChoice : $content.rsvpAnswer[answer]}
                </SegmentedItem>
              {/each}
            </SegmentedControl>
          </form>
        </li>
      {/each}
    </ul>
  {/if}
  {#if !editing}
    <div class="flex flex-wrap items-center gap-3">
      <RsvpAvatars {members} rsvps={answers} title={$content.answers.value} />
      {#if allowed("answerForOthers")}
        <Button {@attach focusOnReturn} variant="subtle" size="xs" onclick={() => (editing = true)}>
          <Pencil />
          {$content.editAnswers}
        </Button>
      {/if}
    </div>
  {/if}
  {#if error}
    <Message tone="danger">{error}</Message>
  {/if}
  {@render footer?.(answers)}
</section>
