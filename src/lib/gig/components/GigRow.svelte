<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import ColumnListRow from "@gaffa/ui/ColumnListRow.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { ChevronRight, ClipboardCheck } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { todayIso } from "#lib/format.js";
  import { useFormat, useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigSummary } from "../gig.types";
  import { everyoneIn, rsvpMarker } from "../rsvp";
  import { displayStatus, requestState } from "../status";
  import Highlighted from "./Highlighted.svelte";
  import RequestDue from "./RequestDue.svelte";

  let { gig, needle = "" }: { gig: GigSummary; needle?: string } = $props();

  const content = useIntlayer("GigRow");
  const format = useFormat();
  const locale = useLocale();

  const cancelled = $derived(gig.status === "cancelled");
  const muted = $derived(cancelled || gig.status === "declined" || gig.status === "requested");
  const awaitingAnswer = $derived(rsvpMarker(gig, todayIso()) === "open");
  const taskLevel = $derived(allowed("edit") ? (gig.tasks?.level ?? null) : null);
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

{#snippet found(text: string)}
  <Highlighted {text} {needle} />
{/snippet}

{#snippet struck(text: string)}
  {#if cancelled}<del>{@render found(text)}</del>{:else}{@render found(text)}{/if}
{/snippet}

{#snippet answerCount()}
  <span class={["text-xs", allIn ? "font-medium text-accent" : "text-muted"]}>
    {allIn ? $content.allIn : $content.inCount({ yes: gig.answers.yes, total: gig.answers.total })}
  </span>
{/snippet}

{#snippet markers()}
  {#if taskLevel && gig.tasks}
    <Badge tone={taskLevel === "overdue" ? "danger" : "warning"} class="shrink-0">
      <ClipboardCheck />
      <span aria-hidden="true">{gig.tasks.open}</span>
      <span class="sr-only">
        {taskLevel === "overdue"
          ? $content.overdueTasks({ count: gig.tasks.open })
          : $content.dueSoonTasks({ count: gig.tasks.open })}
      </span>
    </Badge>
  {/if}
  {#if awaitingAnswer}
    <span
      role="img"
      aria-label={$content.awaitingAnswer}
      class="size-2.5 shrink-0 rounded-full border-2 border-warning"
    ></span>
  {/if}
{/snippet}

<ColumnListRow
  class={[
    "group relative grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3.5 transition-colors hover:bg-surface-2 lg:px-3",
    muted && "text-muted",
  ]}
>
  <div class="flex flex-col items-center lg:flex-row lg:items-baseline lg:gap-2">
    <span class="text-xl font-bold tabular-nums">{gig.date.slice(8, 10)}</span>
    <span class="text-xs text-muted">{weekday.replace(".", "")}</span>
  </div>

  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: gig.id })}
      class="flex min-w-0 flex-col gap-0.5 after:absolute after:inset-0"
    >
      <span class="flex min-w-0 items-center gap-2">
        <span class="truncate font-semibold">{@render struck(place || gig.title)}</span>
        {@render markers()}
      </span>
      {#if place}
        <MetaLine truncate class="text-sm text-muted">
          <MetaItem>{@render struck(gig.title)}</MetaItem>
          {#if venueName}
            <MetaItem>{@render found(venueName)}</MetaItem>
          {/if}
        </MetaLine>
      {:else if venueName}
        <span class="hidden truncate text-sm text-muted lg:block">{@render found(venueName)}</span>
      {/if}
    </a>
    <MetaLine class="text-sm text-muted lg:hidden">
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

  <ChevronRight class="size-4 text-muted lg:hidden" aria-hidden="true" />

  <div class="hidden flex-col gap-0.5 lg:flex">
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
  <div class="hidden text-sm tabular-nums lg:block">
    <span class="sr-only">{$content.timetableKind.getin}</span>{gig.getIn || "–"}
  </div>
  <div class="hidden text-right text-sm text-muted tabular-nums lg:block">
    <span class="sr-only">{$content.distance}</span>{km}
  </div>
  <div class="hidden text-right text-sm font-semibold tabular-nums lg:block">
    <span class="sr-only">{$content.net}</span><span>{format.money(gig.net)}</span>
  </div>
</ColumnListRow>
