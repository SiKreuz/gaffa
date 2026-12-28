<script lang="ts">
  import { afterNavigate, beforeNavigate, goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import EmptyState from "#lib/components/EmptyState.svelte";
  import { todayIso } from "#lib/format.js";
  import CrewGigList from "#lib/gig/components/CrewGigList.svelte";
  import GigList from "#lib/gig/components/GigList.svelte";
  import GigListToolbar from "#lib/gig/components/GigListToolbar.svelte";
  import NextGigCard from "#lib/gig/components/NextGigCard.svelte";
  import SearchHints from "#lib/gig/components/SearchHints.svelte";
  import { playedCount, upcomingCount } from "#lib/gig/gig.js";
  import { allStatuses, gigListSearch, scrollAfterSwitch } from "#lib/gig/listQuery.js";
  import { gigListView } from "#lib/gig/listView.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data } = $props();

  const content = useIntlayer("GigsPage");

  const today = todayIso();
  let search = $derived(page.state.q ?? data.query.q);
  const query = $derived({ ...data.query, q: search });
  const view = $derived(gigListView(data.gigs, query, today));
  const searching = $derived(search.trim() !== "");
  let toolbarHeight = $state(0);
  const listTop = $derived(`${toolbarHeight}px`);
  const upcomingTotal = $derived(upcomingCount(data.gigs, today));

  let listSection: HTMLElement | undefined = $state();
  let previousScroll = 0;

  beforeNavigate(() => {
    previousScroll = window.scrollY;
  });

  afterNavigate(({ type, from, to }) => {
    if (type !== "link" || !from || from.url.pathname !== to?.url.pathname || !listSection) {
      return;
    }
    const listStart = listSection.getBoundingClientRect().top + window.scrollY - toolbarHeight;
    const tabChanged = from.url.searchParams.has("past") !== to.url.searchParams.has("past");
    window.scrollTo({
      top: scrollAfterSwitch({ previous: previousScroll, listStart, tabChanged }),
    });
  });

  async function onsearch(value: string) {
    search = value;
    await goto(`${resolve("/")}${gigListSearch({ ...query, q: value })}`, {
      shallow: true,
      replace: true,
      state: { q: value },
    });
  }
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
      {query}
      counts={view.counts}
      tabs={view.tabs}
      years={view.years}
      {onsearch}
      bind:height={toolbarHeight}
    />

    {#if view.next}
      <NextGigCard gig={view.next} {today} />
    {/if}

    {#if data.gigs.length === 0}
      <Card>
        <EmptyState title={$content.emptyTitle} description={$content.emptyList}>
          {#if allowed("edit")}
            <Button href={resolve("/gigs/new")} variant="primary">
              <Plus />
              {$content.newGig}
            </Button>
          {/if}
        </EmptyState>
      </Card>
    {:else}
      <section
        bind:this={listSection}
        aria-labelledby="gig-list"
        tabindex="-1"
        class="flex flex-col outline-none"
      >
        <h2 id="gig-list" class="sr-only">
          {data.query.past ? $content.past : $content.upcoming}
        </h2>
        {#if view.shown.length > 0}
          <GigList
            gigs={view.shown}
            label={data.query.past ? $content.past.value : $content.upcoming.value}
            byYear={data.query.past}
            needle={search}
          />
        {/if}
        <div role="status" class="flex flex-col gap-2 not-empty:pt-4">
          {#if view.shown.length === 0}
            <p class="px-3 pt-1 text-sm text-muted">
              {#if searching}
                {data.query.past ? $content.noPastMatches : $content.noUpcomingMatches}
              {:else if data.query.past}
                {allStatuses(data.query.statuses) ? $content.noPast : $content.noPastWithStatus}
              {:else}
                {allStatuses(data.query.statuses)
                  ? $content.noUpcoming
                  : $content.noUpcomingWithStatus}
              {/if}
            </p>
          {/if}
          <SearchHints
            {query}
            shown={view.shown.length}
            tabs={view.tabs}
            otherStatuses={view.otherStatuses}
            onfocuslost={() => listSection?.focus({ preventScroll: true })}
          />
        </div>
      </section>
    {/if}
  </div>
{/if}
