<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gaffa/ui/Breadcrumbs.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import CrewAnswerForm from "#lib/gig/components/CrewAnswerForm.svelte";
  import GigDateTile from "#lib/gig/components/GigDateTile.svelte";
  import type { CrewOfferDetail } from "#lib/gig/crewOffer.types.js";
  import { useFormat } from "#lib/i18n/context.js";

  let { offer }: { offer: CrewOfferDetail } = $props();

  const content = useIntlayer("CrewOfferPage");
  const format = useFormat();

  const times = $derived(
    [
      { label: $content.departure, time: offer.departure },
      { label: $content.getIn, time: offer.getIn },
      { label: $content.show, time: offer.showTime },
    ].filter(({ time }) => time !== ""),
  );
</script>

<div class="flex flex-col gap-5">
  <Breadcrumbs
    label={$content.breadcrumbs}
    items={[{ label: $content.gigs, href: resolve("/") }]}
    current={offer.title}
  />
  <div class="flex flex-wrap items-start gap-4">
    <GigDateTile date={offer.date} />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <StatusChip status={offer.status} />
      <PageTitle>{offer.title}</PageTitle>
      <time datetime={offer.date} class="text-muted tabular-nums">{format.date(offer.date)}</time>
      {#if offer.venue}
        <span class="text-muted">
          {[offer.venue.name, offer.venue.city].filter(Boolean).join(", ")}
        </span>
      {/if}
      {#if offer.status === "pending"}
        <span class="text-muted">{$content.bandUndecided}</span>
      {/if}
    </div>
  </div>

  <section aria-labelledby="rsvp" class="flex flex-col gap-3 rounded-2xl bg-surface p-4">
    <div class="flex flex-col">
      <h2 id="rsvp" class="font-semibold">{$content.heading}</h2>
      <p class="text-sm text-muted">{$content.hint}</p>
    </div>
    <CrewAnswerForm gigId={offer.id} title={offer.title} answer={offer.answer} />
    <p role="status" class="text-sm text-muted empty:hidden">
      {#if offer.answer === "yes"}{$content.noMessage}{/if}
    </p>
  </section>

  <Card as="section" padding="md" aria-labelledby="expected-pay" class="flex flex-col gap-1">
    <h2 id="expected-pay" class="text-sm text-muted">{$content.pay}</h2>
    {#if offer.expectedPay === null}
      <p>{$content.payOpen}</p>
    {:else}
      <p class="text-lg font-semibold tabular-nums">{format.amount(offer.expectedPay)}</p>
      <p class="text-sm text-muted">{$content.payHint}</p>
    {/if}
  </Card>

  {#if times.length > 0}
    <Card padding="md">
      <FactList>
        {#each times as { label, time } (label)}<Fact {label}>{time}</Fact>{/each}
      </FactList>
    </Card>
  {/if}
</div>
