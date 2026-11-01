<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { Plus, Route } from "@lucide/svelte";

  import DueTasksPanel from "#lib/checklist/components/DueTasksPanel.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import { formatMonth, formatNumber, todayIso } from "#lib/format.js";
  import GigCalendar from "#lib/gig/components/GigCalendar.svelte";
  import GigRow from "#lib/gig/components/GigRow.svelte";
  import NextGigCard from "#lib/gig/components/NextGigCard.svelte";
  import StatusFilter from "#lib/gig/components/StatusFilter.svelte";
  import ViewSwitch from "#lib/gig/components/ViewSwitch.svelte";
  import { byStatus, gigOverview, monthGroups, statusCounts } from "#lib/gig/gig.js";
  import type { GigSummary } from "#lib/gig/gig.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const today = todayIso();
  const filter = $derived(data.filter);
  const showPast = $derived(page.url.searchParams.has("past"));

  const { upcoming, past, next } = $derived(gigOverview(data.gigs, filter, today));
  const counts = $derived(statusCounts(data.gigs));
  const upcomingCount = $derived(data.gigs.filter((gig) => gig.date >= today).length);
</script>

<svelte:head>
  <title>Gigs · GigOrga</title>
</svelte:head>

{#snippet months(gigs: GigSummary[])}
  {#each monthGroups(gigs) as { month, runs } (month)}
    <section aria-label={formatMonth(`${month}-01`)} class="flex flex-col">
      <h3 class="px-3 pt-5 pb-2 text-xs font-semibold tracking-wider text-muted uppercase">
        {formatMonth(`${month}-01`)}
      </h3>
      {#each runs as run, index (run.tour?.id ?? `solo-${index}`)}
        {#if run.tour}
          <a
            href={resolve("/tours/[id]", { id: run.tour.id })}
            class="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-sm"
          >
            <Route class="size-4 text-muted" aria-hidden="true" />
            <span class="font-semibold">{run.tour.name}</span>
            <span class="text-muted">
              · {run.gigs.length} Stops{run.km === null
                ? ""
                : ` · ${formatNumber(Math.round(run.km))} km gesamt`}
            </span>
          </a>
        {/if}
        <ul class={["divide-y divide-border", run.tour && "border-l-2 border-border"]}>
          {#each run.gigs as gig (gig.id)}
            <li><GigRow {gig} /></li>
          {/each}
        </ul>
      {/each}
    </section>
  {/each}
{/snippet}

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <div class="flex flex-col gap-0.5">
      <h1 class="text-3xl font-bold tracking-tight">Gigs</h1>
      <p class="text-sm text-muted">
        {upcomingCount} kommende Gigs · {counts.played} gespielt
      </p>
    </div>
    {#if allowed("edit")}
      <a href={resolve("/gigs/new")} class="btn btn-primary"><Plus class="size-4" /> Neuer Gig</a>
    {/if}
  </div>

  {#if next && data.view === "list"}
    <NextGigCard gig={next} {today} />
  {/if}

  {#if data.due}
    <DueTasksPanel due={data.due} {today} />
  {/if}

  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
    <ViewSwitch view={data.view} />
    <StatusFilter {filter} {counts} />
  </div>

  {#if data.view === "calendar"}
    <GigCalendar gigs={byStatus(data.gigs, filter)} month={data.month} {today} />
  {/if}

  {#if data.gigs.length === 0}
    <div class="card">
      <EmptyState
        title="Noch keine Gigs"
        description={data.view === "calendar"
          ? "Sobald ihr einen Gig anlegt, erscheint er hier an seinem Datum."
          : "Leg den ersten Gig an – Venue, Zeiten und Deal kannst du danach ergänzen."}
      >
        {#if allowed("edit")}
          <a href={resolve("/gigs/new")} class="btn btn-primary"
            ><Plus class="size-4" /> Neuer Gig</a
          >
        {/if}
      </EmptyState>
    </div>
  {:else if data.view === "list"}
    <section aria-labelledby="upcoming" class="flex flex-col">
      <h2 id="upcoming" class="sr-only">Kommende Gigs</h2>
      <div
        class={[
          "hidden gap-x-4 border-b border-border px-3 pb-2 text-xs font-semibold tracking-wider text-muted uppercase sm:grid",
          allowed("edit")
            ? "grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem_6rem]"
            : "grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem]",
        ]}
        aria-hidden="true"
      >
        <span>Datum</span><span></span><span>Gig</span><span>Status</span><span>Get-in</span>
        <span class="text-right">Strecke</span><span class="text-right">Netto</span>
        {#if allowed("edit")}<span class="text-right">Aufgaben</span>{/if}
      </div>
      {#if upcoming.length === 0}
        <p class="px-3 pt-5 text-sm text-muted">
          Keine kommenden Gigs{filter ? " mit diesem Status" : ""}.
        </p>
      {/if}
      {@render months(upcoming)}
    </section>

    {#if past.length > 0}
      <section aria-labelledby="past" class="flex flex-col">
        {#if showPast}
          <h2 id="past" class="px-3 pt-2 text-xs font-semibold tracking-wider text-muted uppercase">
            Vergangen
          </h2>
          {@render months(past)}
        {:else}
          <h2 id="past" class="sr-only">Vergangen</h2>
          <a
            href="{resolve('/')}?{new URLSearchParams([...page.url.searchParams, ['past', '1']])}"
            class="btn self-start btn-ghost"
          >
            {past.length} vergangene Gigs anzeigen
          </a>
        {/if}
      </section>
    {/if}
  {/if}
</div>
