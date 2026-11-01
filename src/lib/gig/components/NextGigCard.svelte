<script lang="ts">
  import { resolve } from "$app/paths";
  import { Printer } from "@lucide/svelte";

  import { dueLabel } from "#lib/checklist/checklist.js";
  import ChecklistProgress from "#lib/checklist/components/ChecklistProgress.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { formatLongDate, formatMoney, formatNumber, relativeDay } from "#lib/format.js";
  import { gigTypes } from "#lib/labels.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigSummary } from "../gig.types";

  let { gig, today }: { gig: GigSummary; today: string } = $props();

  const times = $derived(
    [
      { label: "Abfahrt", time: gig.departure },
      { label: "Get-in", time: gig.getIn },
      { label: "Show", time: gig.showTime },
    ].filter((entry) => entry.time !== ""),
  );
  const venue = $derived(
    gig.venue ? [gig.venue.name, gig.venue.city].filter(Boolean).join(", ") : "",
  );
</script>

<section
  aria-labelledby="next-gig"
  class="relative grid overflow-hidden rounded-2xl border border-border bg-surface sm:grid-cols-[10rem_minmax(0,1fr)_14rem]"
>
  <div
    class="flex items-center justify-between gap-3 bg-accent px-5 py-4 text-accent-contrast sm:flex-col sm:items-start sm:py-6"
  >
    <h2 id="next-gig" class="text-xs font-semibold tracking-widest uppercase">Nächster Gig</h2>
    <span class="text-lg font-bold sm:text-3xl">{relativeDay(gig.date, today)}</span>
  </div>

  <div class="flex min-w-0 flex-col gap-3 p-5 sm:p-6">
    <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
      <StatusChip status={gig.status} />
      <span>· {formatLongDate(gig.date)} · {gigTypes[gig.type]}</span>
    </div>
    <div class="flex flex-col gap-0.5">
      <a
        href={resolve("/gigs/[id]", { id: gig.id })}
        class="text-2xl font-bold tracking-tight after:absolute after:inset-0">{gig.title}</a
      >
      {#if venue}<span class="text-muted">{venue}</span>{/if}
    </div>
    {#if times.length > 0}
      <dl class="grid grid-cols-3 gap-3 sm:flex sm:gap-8">
        {#each times as entry (entry.label)}
          <div class="flex flex-col-reverse border-t-2 border-border pt-2">
            <dt class="text-xs text-muted">{entry.label}</dt>
            <dd class="text-lg font-semibold tabular-nums">{entry.time}</dd>
          </div>
        {/each}
      </dl>
    {/if}
    {#if gig.tasks && allowed("edit")}
      <div class="flex flex-col gap-2 rounded-xl bg-surface-2 p-3 text-sm">
        <div class="flex items-baseline justify-between gap-2">
          <span class="font-semibold">Checkliste</span>
          <span class="text-muted">{gig.tasks.done} von {gig.tasks.total} erledigt</span>
        </div>
        <ChecklistProgress done={gig.tasks.done} total={gig.tasks.total} label="Checkliste" />
        {#if gig.tasks.next}
          <div class="flex flex-wrap items-baseline gap-x-2">
            <span class="text-xs text-muted">Als Nächstes</span>
            <span class="font-medium">{gig.tasks.next.label}</span>
            <span class="text-xs text-muted">{dueLabel(gig.tasks.next.dueDate, today)}</span>
          </div>
        {/if}
      </div>
    {/if}
  </div>

  <div class="flex flex-col gap-3 border-t border-border p-5 sm:border-t-0 sm:border-l sm:p-6">
    <dl class="flex flex-col gap-2 text-sm">
      <div class="flex justify-between gap-4">
        <dt class="text-muted">Strecke</dt>
        <dd class="font-semibold tabular-nums">
          {gig.tripKm === null ? "–" : `${formatNumber(Math.round(gig.tripKm))} km`}
        </dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-muted">Netto</dt>
        <dd class="font-semibold tabular-nums">
          {gig.net === null ? "–" : `≈ ${formatMoney(gig.net)}`}
        </dd>
      </div>
    </dl>
    <a
      href={resolve("/gigs/[id]/daysheet", { id: gig.id })}
      class="relative mt-auto btn bg-surface-2 hover:bg-border"
    >
      <Printer class="size-4" aria-hidden="true" /> Tagesplan
    </a>
  </div>
</section>
