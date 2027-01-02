<script lang="ts">
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import EmptyState from "#lib/components/EmptyState.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { CrewGigSummary } from "../crewGig.types";
  import type { CrewGigLists } from "../crewOffer.types";
  import CrewGigRow from "./CrewGigRow.svelte";
  import CrewOfferRow from "./CrewOfferRow.svelte";

  let { gigs, offers, unneeded, today }: CrewGigLists & { today: string } = $props();

  const content = useIntlayer("CrewGigList");
  const format = useFormat();
  const headingClass = "px-1 text-xs font-semibold tracking-wider text-muted uppercase";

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

  {#if offers.length > 0}
    <section aria-labelledby="crew-offers" class="flex flex-col gap-2">
      <h2 id="crew-offers" class={headingClass}>{$content.offers}</h2>
      <p class="px-1 text-sm text-muted">{$content.offersHint}</p>
      <Card as="ul" divided>
        {#each offers as offer (offer.id)}<li><CrewOfferRow {offer} /></li>{/each}
      </Card>
    </section>
  {/if}

  {#if gigs.length + offers.length + unneeded.length === 0}
    <Card>
      <EmptyState title={$content.emptyTitle} description={$content.emptyText} />
    </Card>
  {:else if gigs.length > 0}
    <section aria-labelledby="crew-upcoming" class="flex flex-col gap-2">
      <h2 id="crew-upcoming" class={headingClass}>
        {$content.upcoming}
      </h2>
      {#if upcoming.length === 0}
        <p class="px-1 text-sm text-muted">{$content.noUpcoming}</p>
      {:else}
        {@render list(upcoming)}
      {/if}
    </section>
  {/if}

  {#if unneeded.length > 0}
    <section aria-labelledby="crew-unneeded" class="flex flex-col gap-2">
      <h2 id="crew-unneeded" class={headingClass}>{$content.unneeded}</h2>
      <Card as="ul" divided>
        {#each unneeded as gig (gig.id)}
          <li class="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 px-4 py-3.5">
            <time datetime={gig.date} class="text-sm font-semibold tabular-nums">
              {format.date(gig.date)}
            </time>
            <div class="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
              <span class="font-semibold">{gig.title}</span>
              {#if gig.venue}
                <span class="text-sm text-muted">
                  {[gig.venue.name, gig.venue.city].filter(Boolean).join(", ")}
                </span>
              {/if}
            </div>
          </li>
        {/each}
      </Card>
    </section>
  {/if}

  {#if past.length > 0}
    <section aria-labelledby="crew-past" class="flex flex-col gap-2">
      <h2 id="crew-past" class={headingClass}>
        {$content.past}
      </h2>
      {@render list(past)}
    </section>
  {/if}
</div>
