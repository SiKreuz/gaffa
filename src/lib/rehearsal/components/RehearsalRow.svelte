<script lang="ts">
  import { enhance } from "$app/forms";
  import Badge from "@gigorga/ui/Badge.svelte";
  import Button from "@gigorga/ui/Button.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
  import { Check, FileText, MapPin, Pencil, Repeat, RotateCcw, Trash2, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import type { RsvpAnswer } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { answerOf, rosterGroups, rosterIcon } from "#lib/rsvp/roster.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import type { Member } from "#lib/user/user.types.js";

  import { isOpenFor } from "../rehearsal";
  import type { Rehearsal } from "../rehearsal.types";
  import RehearsalFields from "./RehearsalFields.svelte";
  import RehearsalSeriesEditFields from "./RehearsalSeriesEditFields.svelte";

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
    userId: string;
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
  const roster = $derived(rosterGroups(members, rsvps));
  const open = $derived(isOpenFor({ ...rehearsal, rsvps }, userId, today));
  const titleId = $derived(`rehearsal-${rehearsal.id}-title`);
  const choices: { answer: RsvpAnswer; icon: typeof Check }[] = [
    { answer: "yes", icon: Check },
    { answer: "no", icon: X },
  ];

  function answered(answer: RsvpAnswer) {
    rsvps = [...rsvps.filter((rsvp) => rsvp.userId !== userId), { userId, answer }];
  }

  let following = $state(false);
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
    <SectionForm
      action={following ? "?/updateSeries" : "?/update"}
      label={following ? $content.saveSeries.value : undefined}
      onsaved={finishEditing}
      oncancel={finishEditing}
    >
      <input type="hidden" name="id" value={rehearsal.id} />
      {#if rehearsal.series}
        <SegmentedControl label={$content.scope}>
          <SegmentedItem active={!following} onclick={() => (following = false)}>
            {$content.onlyThis}
          </SegmentedItem>
          <SegmentedItem active={following} onclick={() => (following = true)}>
            {$content.following}
          </SegmentedItem>
        </SegmentedControl>
      {/if}
      {#if rehearsal.series && following}
        <RehearsalSeriesEditFields {rehearsal} series={rehearsal.series} {errors} />
      {:else}
        <RehearsalFields {rehearsal} {errors} />
        {#if rehearsal.series}
          <p class="text-sm text-muted">{$content.onlyThisNote}</p>
        {/if}
      {/if}
      {#snippet extra()}
        <div class="mr-auto flex flex-wrap gap-2">
          {#if !rehearsal.cancelled}
            <Button type="submit" size="md" formaction="?/cancel" formnovalidate>
              {$content.cancelRehearsal}
            </Button>
          {/if}
          <ConfirmButton
            message={$content.confirmDelete({ date: format.date(rehearsal.date) })}
            label={$content.delete}
            formaction="?/delete"
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      {/snippet}
    </SectionForm>
  </div>
{:else}
  <div
    class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto]"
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
          {rehearsal.start}–{rehearsal.end}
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
      {#if roster.length > 0}
        <ul aria-label={$content.answers} class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {#each roster as { answer, names } (answer)}
            <li>
              <span aria-hidden="true">{rosterIcon[answer ?? "open"]}</span>
              <span class="sr-only">{$content.rosterLabel[answer ?? "open"]}</span>
              {names.join(", ")}
            </li>
          {/each}
        </ul>
      {/if}
    </div>
    <div
      role="group"
      aria-labelledby={titleId}
      class="col-start-2 flex flex-wrap items-center gap-2 sm:col-start-3"
    >
      {#if !rehearsal.cancelled}
        <form
          method="POST"
          action="?/rsvp"
          class="flex gap-2"
          use:enhance={({ formData }) => {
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
          }}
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
          <form method="POST" action="?/reinstate" use:enhance>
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
    {#if errors._}
      <div class="col-span-full">
        <Message tone="danger">{errors._}</Message>
      </div>
    {/if}
  </div>
{/if}
