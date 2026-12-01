<script lang="ts">
  import { resolve } from "$app/paths";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Check, ChevronRight, X } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { tasksLabel } from "#lib/checklist/overview.js";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { todayIso } from "#lib/format.js";
  import { useFormat, useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigSummary } from "../gig.types";
  import { everyoneIn, rsvpMarker } from "../rsvp";
  import { displayStatus, requestState } from "../status";
  import RequestDue from "./RequestDue.svelte";

  let { gig }: { gig: GigSummary } = $props();

  const content = useIntlayer("GigRow");
  const format = useFormat();
  const locale = useLocale();

  const cancelled = $derived(gig.status === "cancelled");
  const muted = $derived(cancelled || gig.status === "declined" || gig.status === "requested");
  const marker = $derived(rsvpMarker(gig, todayIso()));
  const status = $derived(displayStatus(gig, todayIso()));
  const request = $derived(requestState(gig, todayIso()));
  const allIn = $derived(everyoneIn(gig.answers));
  const place = $derived(gig.venue?.city ?? "");
  const venueName = $derived(gig.venue?.name ?? "");
  const km = $derived(gig.tripKm === null ? "–" : `${format.number(Math.round(gig.tripKm))} km`);
  const weekday = $derived(
    new Date(`${gig.date}T00:00:00Z`).toLocaleDateString(intlLocale(locale.current), {
      weekday: "short",
      timeZone: "UTC",
    }),
  );
</script>

{#snippet struck(text: string)}
  {#if cancelled}<del>{text}</del>{:else}{text}{/if}
{/snippet}

{#snippet answerCount()}
  <span class={["text-xs", allIn ? "font-medium text-accent" : "text-muted"]}>
    {allIn ? $content.allIn : $content.inCount({ yes: gig.answers.yes, total: gig.answers.total })}
  </span>
{/snippet}

<div
  class={[
    "group relative grid grid-cols-[3rem_1.25rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-3",
    allowed("edit")
      ? "sm:grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem_6rem]"
      : "sm:grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem]",
    muted && "text-muted",
  ]}
>
  <div class="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-2">
    <span class="text-xl font-bold tabular-nums">{gig.date.slice(8, 10)}</span>
    <span class="text-xs text-muted">{weekday.replace(".", "")}</span>
  </div>

  <span class="flex justify-center">
    {#if marker === "yes"}
      <Check class="size-4 text-success" role="img" aria-label={$content.rsvpAnswer.yes.value} />
    {:else if marker === "no"}
      <X class="size-4 text-danger" role="img" aria-label={$content.rsvpAnswer.no.value} />
    {:else if marker === "open"}
      <span
        role="img"
        aria-label={$content.awaitingAnswer}
        class="size-2.5 rounded-full border-2 border-warning"
      ></span>
    {/if}
  </span>
  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: gig.id })}
      class="flex min-w-0 flex-col gap-0.5 after:absolute after:inset-0"
    >
      <span class="truncate font-semibold">{@render struck(place || gig.title)}</span>
      {#if place}
        <MetaLine truncate class="text-sm text-muted">
          <MetaItem>{@render struck(gig.title)}</MetaItem>
          {#if venueName}
            <MetaItem>{venueName}</MetaItem>
          {/if}
        </MetaLine>
      {:else if venueName}
        <span class="hidden truncate text-sm text-muted sm:block">{venueName}</span>
      {/if}
    </a>
    <MetaLine class="text-sm text-muted sm:hidden">
      <MetaItem><StatusChip {status} /></MetaItem>
      {#if request}
        <RequestDue {request} compact />
      {/if}
      {#if gig.status === "pending"}
        <MetaItem>{@render answerCount()}</MetaItem>
      {/if}
      {#if gig.getIn}
        <MetaItem>{$content.timetableKind.getin} {gig.getIn}</MetaItem>
      {:else if gig.tripKm !== null}
        <MetaItem>{km}</MetaItem>
      {/if}
    </MetaLine>
  </div>

  <ChevronRight class="size-4 text-muted sm:hidden" aria-hidden="true" />

  <div class="hidden flex-col gap-0.5 sm:flex">
    <StatusChip {status} />
    {#if gig.status === "pending"}
      {@render answerCount()}
    {/if}
    {#if request}
      <MetaLine class="text-xs text-muted">
        <RequestDue {request} compact />
      </MetaLine>
    {/if}
  </div>
  <div class="hidden text-sm tabular-nums sm:block">
    <span class="sr-only">{$content.timetableKind.getin}</span>{gig.getIn || "–"}
  </div>
  <div class="hidden text-right text-sm text-muted tabular-nums sm:block">
    <span class="sr-only">{$content.distance}</span>{km}
  </div>
  <div class="hidden text-right text-sm font-semibold tabular-nums sm:block">
    <span class="sr-only">{$content.net}</span><span>{format.money(gig.net)}</span>
  </div>
  {#if allowed("edit")}
    <div
      class={[
        "hidden text-right text-sm tabular-nums sm:block",
        gig.tasks?.level === "overdue" && "font-semibold text-danger",
        gig.tasks?.level === "soon" && "font-semibold text-warning",
        (gig.tasks === null || gig.tasks.level === null) && "text-muted",
      ]}
    >
      <span class="sr-only">{$content.tasks}</span>{tasksLabel(gig.tasks, locale.current)}
      {#if gig.tasks?.level === "overdue"}
        <span class="sr-only">{$content.overdue}</span>
      {:else if gig.tasks?.level === "soon"}
        <span class="sr-only">{$content.dueSoon}</span>
      {/if}
    </div>
  {/if}
</div>
