<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import DueTasksStrip from "#lib/checklist/components/DueTasksStrip.svelte";
  import EmptyState from "#lib/components/EmptyState.svelte";
  import { todayIso } from "#lib/format.js";
  import CrewGigList from "#lib/gig/components/CrewGigList.svelte";
  import GigList from "#lib/gig/components/GigList.svelte";
  import NextGigCard from "#lib/gig/components/NextGigCard.svelte";
  import StatusFilter from "#lib/gig/components/StatusFilter.svelte";
  import { gigOverview, playedCount, statusCounts, upcomingCount } from "#lib/gig/gig.js";
  import { gigListSearch } from "#lib/gig/listQuery.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const content = useIntlayer("GigsPage");

  const today = todayIso();
  const filter = $derived(data.query.status);

  const { upcoming, past, next } = $derived(gigOverview(data.gigs, filter, today));
  const counts = $derived(statusCounts(data.gigs));
  const upcomingTotal = $derived(upcomingCount(data.gigs, today));
</script>

<svelte:head>
  <title>{$content.title}</title>
</svelte:head>

{#if data.crewGigs}
  <CrewGigList gigs={data.crewGigs} {today} />
{:else}
  <div class="flex flex-col gap-6">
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

    {#if data.due}
      <DueTasksStrip due={data.due} {today} />
    {/if}

    {#if next}
      <NextGigCard gig={next} {today} />
    {/if}

    <StatusFilter query={data.query} {counts} />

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
      <section aria-labelledby="upcoming" class="flex flex-col">
        <h2 id="upcoming" class="sr-only">{$content.upcoming}</h2>
        {#if upcoming.length === 0}
          <p class="px-3 pt-5 text-sm text-muted">
            {filter ? $content.noUpcomingWithStatus : $content.noUpcoming}
          </p>
        {/if}
        <GigList gigs={upcoming} label={$content.upcoming} />
      </section>

      {#if past.length > 0}
        <section aria-labelledby="past" class="flex flex-col">
          {#if data.query.past}
            <h2
              id="past"
              class="px-3 pt-2 text-xs font-semibold tracking-wider text-muted uppercase"
            >
              {$content.past}
            </h2>
            <GigList gigs={past} label={$content.past} />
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
{/if}
