<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DueTasksStrip from "#lib/checklist/components/DueTasksStrip.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import { gigStatuses } from "#lib/enums.js";
  import { todayIso } from "#lib/format.js";
  import CrewGigList from "#lib/gig/components/CrewGigList.svelte";
  import GigList from "#lib/gig/components/GigList.svelte";
  import GigListToolbar from "#lib/gig/components/GigListToolbar.svelte";
  import NextGigCard from "#lib/gig/components/NextGigCard.svelte";
  import { gigOverview, playedCount, statusCounts, upcomingCount } from "#lib/gig/gig.js";
  import { allStatuses } from "#lib/gig/listQuery.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const content = useIntlayer("GigsPage");

  const today = todayIso();
  const { upcoming, past, next } = $derived(gigOverview(data.gigs, data.query.statuses, today));
  const everyStatus = $derived(gigOverview(data.gigs, gigStatuses, today));
  const counts = $derived(statusCounts(data.query.past ? everyStatus.past : everyStatus.upcoming));
  const shown = $derived(data.query.past ? past : upcoming);
  const years = $derived([...new Set(past.map((gig) => gig.date.slice(0, 4)))]);
  let toolbarHeight = $state(0);
  const listTop = $derived(`${toolbarHeight}px`);
  const upcomingTotal = $derived(upcomingCount(data.gigs, today));
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

{#if data.crewGigs}
  <CrewGigList gigs={data.crewGigs} {today} />
{:else}
  <div class="flex flex-col gap-6" style:--column-list-top={listTop}>
    <div class="flex items-center justify-between gap-4">
      <div class="flex flex-col gap-0.5">
        <PageTitle>{$content.heading}</PageTitle>
        <p class="text-sm text-muted">
          {$content.upcomingCount({ count: upcomingTotal })} · {$content.playedCount({
            count: playedCount(data.gigs, today),
          })}
        </p>
      </div>
      {#if allowed("edit")}
        <Button href={resolve("/gigs/new")} variant="primary"><Plus /> {$content.newGig}</Button>
      {/if}
    </div>

    <GigListToolbar
      query={data.query}
      {counts}
      tabs={{ upcoming: upcoming.length, past: past.length }}
      {years}
      bind:height={toolbarHeight}
    />

    {#if data.due}
      <DueTasksStrip due={data.due} {today} />
    {/if}

    {#if next && !data.query.past}
      <NextGigCard gig={next} {today} />
    {/if}

    {#if data.gigs.length === 0}
      <Card>
        <EmptyState title={$content.emptyTitle} description={$content.emptyList}>
          {#if allowed("edit")}
            <Button href={resolve("/gigs/new")} variant="primary"><Plus /> {$content.newGig}</Button
            >
          {/if}
        </EmptyState>
      </Card>
    {:else}
      <section aria-labelledby="gig-list" class="flex flex-col">
        <h2 id="gig-list" class="sr-only">
          {data.query.past ? $content.past : $content.upcoming}
        </h2>
        {#if shown.length === 0}
          <p class="px-3 pt-5 text-sm text-muted">
            {#if data.query.past}
              {allStatuses(data.query.statuses) ? $content.noPast : $content.noPastWithStatus}
            {:else}
              {allStatuses(data.query.statuses)
                ? $content.noUpcoming
                : $content.noUpcomingWithStatus}
            {/if}
          </p>
        {:else}
          <GigList
            gigs={shown}
            label={data.query.past ? $content.past.value : $content.upcoming.value}
            byYear={data.query.past}
          />
        {/if}
      </section>
    {/if}
  </div>
{/if}
