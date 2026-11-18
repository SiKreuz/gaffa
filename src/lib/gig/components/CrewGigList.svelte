<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import EmptyState from "#lib/components/EmptyState.svelte";

  import type { CrewGigSummary } from "../crewGig.types";
  import CrewGigRow from "./CrewGigRow.svelte";

  let { gigs, today }: { gigs: CrewGigSummary[]; today: string } = $props();

  const content = useIntlayer("CrewGigList");

  const upcoming = $derived(gigs.filter((gig) => gig.date >= today));
  const past = $derived(gigs.filter((gig) => gig.date < today).toReversed());
</script>

{#snippet list(rows: CrewGigSummary[])}
  <Card as="ul" divided>
    {#each rows as gig (gig.id)}
      <li><CrewGigRow {gig} {today} /></li>
    {/each}
  </Card>
{/snippet}

<div class="flex flex-col gap-6">
  <div class="flex flex-col gap-0.5">
    <PageTitle>{$content.heading}</PageTitle>
    <p class="text-sm text-muted">{$content.intro}</p>
  </div>

  {#if gigs.length === 0}
    <Card>
      <EmptyState title={$content.emptyTitle} description={$content.emptyText} />
    </Card>
  {:else}
    <section aria-labelledby="crew-upcoming" class="flex flex-col gap-2">
      <h2 id="crew-upcoming" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
        {$content.upcoming}
      </h2>
      {#if upcoming.length === 0}
        <p class="px-1 text-sm text-muted">{$content.noUpcoming}</p>
      {:else}
        {@render list(upcoming)}
      {/if}
    </section>
    {#if past.length > 0}
      <section aria-labelledby="crew-past" class="flex flex-col gap-2">
        <h2 id="crew-past" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
          {$content.past}
        </h2>
        {@render list(past)}
      </section>
    {/if}
  {/if}
</div>
