<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { Plus, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DueTasksStrip from "#lib/checklist/components/DueTasksStrip.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import { todayIso } from "#lib/format.js";
  import GigCalendar from "#lib/gig/components/GigCalendar.svelte";
  import GigRow from "#lib/gig/components/GigRow.svelte";
  import NextGigCard from "#lib/gig/components/NextGigCard.svelte";
  import StatusFilter from "#lib/gig/components/StatusFilter.svelte";
  import ViewSwitch from "#lib/gig/components/ViewSwitch.svelte";
  import { byStatus, gigOverview, monthGroups, playedCount, statusCounts } from "#lib/gig/gig.js";
  import type { GigSummary } from "#lib/gig/gig.types.js";
  import { gigListSearch } from "#lib/gig/listQuery.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const content = useIntlayer("GigsPage");
  const format = useFormat();

  const today = todayIso();
  const filter = $derived(data.query.status);

  const { upcoming, past, next } = $derived(gigOverview(data.gigs, filter, today));
  const counts = $derived(statusCounts(data.gigs));
  const upcomingCount = $derived(
    byStatus(data.gigs, null).filter((gig) => gig.date >= today).length,
  );
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

{#snippet months(gigs: GigSummary[])}
  {#each monthGroups(gigs) as { month, runs } (month)}
    <section aria-label={format.month(`${month}-01`)} class="flex flex-col">
      <h3 class="px-3 pt-5 pb-2 text-xs font-semibold tracking-wider text-muted uppercase">
        {format.month(`${month}-01`)}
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
              · {$content.stops({ count: run.gigs.length })}{run.km === null
                ? ""
                : ` · ${$content.totalKm({ km: format.number(Math.round(run.km)) })}`}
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
      <PageTitle>{$content.heading}</PageTitle>
      <p class="text-sm text-muted">
        {$content.upcomingCount({ count: upcomingCount })} · {$content.playedCount({
          count: playedCount(data.gigs, today),
        })}
      </p>
    </div>
    {#if allowed("edit")}
      <Button href={resolve("/gigs/new")} variant="primary"><Plus /> {$content.newGig}</Button>
    {/if}
  </div>

  {#if data.due}
    <DueTasksStrip due={data.due} {today} />
  {/if}

  {#if next && data.query.view === "list"}
    <NextGigCard gig={next} {today} />
  {/if}

  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
    <ViewSwitch query={data.query} />
    <StatusFilter query={data.query} {counts} />
  </div>

  {#if data.query.view === "calendar"}
    <GigCalendar
      gigs={byStatus(data.gigs, filter)}
      rehearsals={data.rehearsals}
      query={data.query}
      month={data.month}
      {today}
    />
  {/if}

  {#if data.gigs.length === 0}
    <Card>
      <EmptyState
        title={$content.emptyTitle}
        description={data.query.view === "calendar" ? $content.emptyCalendar : $content.emptyList}
      >
        {#if allowed("edit")}
          <Button href={resolve("/gigs/new")} variant="primary"><Plus /> {$content.newGig}</Button>
        {/if}
      </EmptyState>
    </Card>
  {:else if data.query.view === "list"}
    <section aria-labelledby="upcoming" class="flex flex-col">
      <h2 id="upcoming" class="sr-only">{$content.upcoming}</h2>
      <div
        class={[
          "hidden gap-x-4 border-b border-border px-3 pb-2 text-xs font-semibold tracking-wider text-muted uppercase sm:grid",
          allowed("edit")
            ? "grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem_6rem]"
            : "grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem]",
        ]}
        aria-hidden="true"
      >
        <span>{$content.date}</span><span></span><span>{$content.gig}</span><span
          >{$content.status}</span
        ><span>{$content.timetableKind.getin}</span>
        <span class="text-right">{$content.distance}</span><span class="text-right"
          >{$content.net}</span
        >
        {#if allowed("edit")}<span class="text-right">{$content.tasks}</span>{/if}
      </div>
      {#if upcoming.length === 0}
        <p class="px-3 pt-5 text-sm text-muted">
          {filter ? $content.noUpcomingWithStatus : $content.noUpcoming}
        </p>
      {/if}
      {@render months(upcoming)}
    </section>

    {#if past.length > 0}
      <section aria-labelledby="past" class="flex flex-col">
        {#if data.query.past}
          <h2 id="past" class="px-3 pt-2 text-xs font-semibold tracking-wider text-muted uppercase">
            {$content.past}
          </h2>
          {@render months(past)}
        {:else}
          <h2 id="past" class="sr-only">{$content.past}</h2>
          <Button
            href="{resolve('/')}{gigListSearch({ ...data.query, past: true })}"
            data-sveltekit-noscroll
            class="self-start"
          >
            {$content.showPast({ count: past.length })}
          </Button>
        {/if}
      </section>
    {/if}
  {/if}

  {#if filter === null && counts.declined > 0}
    <p class="px-3 text-sm text-muted">
      {$content.declinedHidden({ count: counts.declined })} ·
      <Link
        href="{resolve('/')}{gigListSearch({ ...data.query, status: 'declined' })}"
        data-sveltekit-noscroll>{$content.showDeclined}</Link
      >
    </p>
  {/if}
</div>
