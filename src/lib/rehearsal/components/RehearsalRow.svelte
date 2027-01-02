<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Check, FileText, MapPin, Pencil, Repeat, RotateCcw, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { RsvpAnswer } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import RsvpAvatars from "#lib/rsvp/components/RsvpAvatars.svelte";
  import { answerOf } from "#lib/rsvp/roster.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import { isOpenFor, rehearsalTimes } from "../rehearsal";
  import type { Rehearsal } from "../rehearsal.types";
  import RehearsalEditor from "./RehearsalEditor.svelte";

  let {
    rehearsal,
    members,
    userId,
    today,
    errors,
    editing = $bindable(false),
  }: {
    rehearsal: Rehearsal;
    members: Member[];
    userId: UserId;
    today: string;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("RehearsalRow");
  const format = useFormat();

  const tile = $derived(format.dateTile(rehearsal.date));
  const longDate = $derived(format.longDate(rehearsal.date));
  let rsvps = $derived(rehearsal.rsvps);
  const mine = $derived(answerOf(rsvps, userId));
  const open = $derived(isOpenFor({ ...rehearsal, rsvps }, userId, today));
  const titleId = $derived(`rehearsal-${rehearsal.id}-title`);
  const choices: { answer: RsvpAnswer; icon: typeof Check }[] = [
    { answer: "yes", icon: Check },
    { answer: "no", icon: X },
  ];

  function answered(answer: RsvpAnswer) {
    rsvps = [...rsvps.filter((rsvp) => rsvp.userId !== userId), { userId, answer }];
  }

  let returnFocus = false;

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

  function focusFirstField(editor: HTMLElement) {
    editor.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
  }
</script>

{#if editing}
  <div {@attach focusFirstField}>
    <RehearsalEditor {rehearsal} {errors} ondone={finishEditing} />
  </div>
{:else}
  <div
    class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-y-1.5"
  >
    <time
      datetime={rehearsal.date}
      aria-hidden="true"
      class={[
        "flex h-15 flex-col items-center justify-center rounded-xl bg-surface-2 leading-tight",
        rehearsal.cancelled && "text-muted",
      ]}
    >
      <span class="text-xs font-semibold text-muted uppercase">{tile.weekday}</span>
      <span class="text-xl font-bold tabular-nums">{tile.day}</span>
      <span class="text-xs font-semibold text-muted uppercase">{tile.month}</span>
    </time>
    <div class="flex min-w-0 flex-col gap-1.5">
      <div class="flex flex-wrap items-center gap-2">
        <h3
          id={titleId}
          class={["font-semibold tabular-nums", rehearsal.cancelled && "text-muted line-through"]}
        >
          <span class="sr-only">{longDate},</span>
          {rehearsalTimes(rehearsal, format.shortDay)}
        </h3>
        {#if rehearsal.series}
          <Badge tone="accent"><Repeat />{$content.every[rehearsal.series.weekday]}</Badge>
          {#if rehearsal.detached}
            <Badge>{$content.detached}</Badge>
          {/if}
        {/if}
        {#if rehearsal.cancelled}
          <Badge tone="danger">{$content.cancelled}</Badge>
        {:else if open}
          <Badge tone="warning">{$content.open}</Badge>
        {/if}
      </div>
      {#if rehearsal.place}
        <p class="flex items-center gap-1.5 text-sm text-muted">
          <MapPin class="size-3.5 shrink-0" />{rehearsal.place}
        </p>
      {/if}
      {#if rehearsal.notes}
        <p class="flex items-center gap-1.5 text-sm text-muted">
          <FileText class="size-3.5 shrink-0" />{rehearsal.notes}
        </p>
      {/if}
    </div>
    <div class="col-span-full flex flex-wrap items-center justify-between gap-3 sm:contents">
      <div class="flex sm:col-start-2">
        <RsvpAvatars {members} {rsvps} title={longDate} />
      </div>
      <div
        role="group"
        aria-labelledby={titleId}
        class="flex flex-wrap items-center gap-2 sm:col-start-3 sm:row-span-2 sm:row-start-1"
      >
        {#if !rehearsal.cancelled}
          <form
            method="POST"
            action="?/rsvp"
            class="flex gap-2"
            {@attach enhance(
              ({ formData }) => {
                const answer = formData.get("answer");
                if (answer === "yes" || answer === "no") {
                  answered(answer);
                }
                return async ({ result, update }) => {
                  await update({ reset: false });
                  if (result.type !== "success") {
                    rsvps = rehearsal.rsvps;
                  }
                };
              },
              { repeat: true },
            )}
          >
            <input type="hidden" name="id" value={rehearsal.id} />
            {#each choices as { answer, icon: Icon } (answer)}
              <Button
                type="submit"
                name="answer"
                value={answer}
                aria-pressed={mine === answer}
                variant="toggle"
                tone={answer === "yes" ? "success" : "danger"}
                size="sm"
              >
                <Icon />
                {$content.rsvpAnswer[answer]}
              </Button>
            {/each}
          </form>
        {/if}
        {#if allowed("edit")}
          {#if rehearsal.cancelled}
            <form method="POST" action="?/reinstate" {@attach enhance()}>
              <input type="hidden" name="id" value={rehearsal.id} />
              <Button type="submit" size="sm"><RotateCcw />{$content.reinstate}</Button>
            </form>
          {/if}
          <IconButton
            {@attach focusOnReturn}
            label={$content.editRehearsal({ date: longDate })}
            onclick={() => (editing = true)}
          >
            <Pencil />
          </IconButton>
        {/if}
      </div>
    </div>
    {#if errors._}
      <div class="col-span-full">
        <Message tone="danger">{errors._}</Message>
      </div>
    {/if}
  </div>
{/if}
