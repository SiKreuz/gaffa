<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { Scale } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { CrewSettlement } from "../crewSettlement.types";
  import { amountTone } from "../tone";
  import ComparisonTable from "./ComparisonTable.svelte";

  let { settlement, closed = false }: { settlement: CrewSettlement; closed?: boolean } = $props();

  const content = useIntlayer("CrewSettlementSection");
  const format = useFormat();
  const headingId = $props.id();

  const { booked, over, comparison, tour, split, expected } = $derived(settlement);
  const result = $derived(comparison.result);
  const cutLabel = $derived.by(() => {
    if (split?.kind !== "preview") {
      return split?.shortfall ? $content.bandCut.value : $content.keptByBand.value;
    }
    const percent = format.number(split.cutPercent);
    return split.cutAfterEngineer
      ? $content.bandCutAfterEngineer({ percent }).value
      : $content.bandCutPercent({ percent }).value;
  });
  function minimumText(minimum: number, mixed: number): string {
    const each = format.amount(minimum);
    return $content.minimum({ amount: tour ? `${mixed} × ${each}` : each }).value;
  }

  const reasons = $derived.by(() => {
    if (!split?.own) {
      return [];
    }
    const { fixed } = split.own;
    const agreed = fixed === null ? [] : [$content.fixed({ amount: format.amount(fixed) }).value];
    if (split.kind === "settled" || split.own.units === 0) {
      return agreed;
    }
    const { units, mixed, minimum } = split.own;
    return [
      minimum === null
        ? $content.ownUnits({ count: units, total: split.units }).value
        : minimumText(minimum, mixed),
      ...agreed,
    ];
  });
</script>

{#snippet figure(label: string, value: string, tone = "")}
  <div>
    <dt class="text-xs text-muted">{label}</dt>
    <dd class={["font-semibold tabular-nums", tone]}>{value}</dd>
  </div>
{/snippet}

<Section id="books" title={$content.title.value} icon={Scale} editable={false}>
  {#snippet summary()}
    <div class="flex flex-col gap-5">
      {#if booked}
        {#if over}
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div class="text-xs text-muted">{$content.result}</div>
              <div class={["text-xl font-semibold tabular-nums", amountTone(result.actual)]}>
                {format.amount(result.actual)}
              </div>
            </div>
            {#if result.difference !== null}
              <div class={["text-sm tabular-nums", amountTone(result.difference) || "text-muted"]}>
                {$content.versusPlan({ difference: format.signedAmount(result.difference) })}
              </div>
            {/if}
          </div>
        {/if}
        <ComparisonTable {comparison} toned={over} />
      {:else}
        <p class="flex flex-wrap gap-x-3 text-sm text-muted">
          <span>{$content.noEntries}</span>
          {#if result.expected !== null}
            <span>{$content.planned({ amount: format.amount(result.expected) })}</span>
          {/if}
        </p>
      {/if}
      {#if tour}
        <div class="flex flex-col gap-2 border-t border-border pt-4">
          <p class="text-sm text-muted">{$content.onTour({ tour: tour.name })}</p>
          <div role="group" aria-label={$content.tourFigures.value}>
            <dl class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {@render figure($content.expected.value, format.amount(tour.result.expected))}
              {@render figure(
                $content.actual.value,
                format.amount(tour.result.actual),
                over ? amountTone(tour.result.actual) : "",
              )}
              {@render figure(
                $content.difference.value,
                format.signedAmount(tour.result.difference),
                over ? amountTone(tour.result.difference) : "",
              )}
            </dl>
          </div>
          {#if tour.unbooked > 0}
            <Message tone="warning" live={false}>
              {$content.unbooked({ count: tour.unbooked, total: tour.gigs })}
            </Message>
          {/if}
        </div>
      {/if}
      {#if split}
        <section
          aria-labelledby={headingId}
          class="flex flex-col gap-3 border-t border-border pt-4"
        >
          {#if split.kind === "settled"}
            <div class="flex flex-wrap items-center gap-2">
              <h3 id={headingId}><Badge tone="success">{$content.settled}</Badge></h3>
              <span class="text-sm text-muted">
                {$content.settledOn({ date: format.dayMonthYear(split.at) })}
              </span>
            </div>
          {:else}
            <h3 id={headingId} class="text-xs font-semibold tracking-wide text-muted uppercase">
              {$content.split}
            </h3>
          {/if}
          <dl class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {@render figure($content.profit.value, format.amount(split.profit))}
            {@render figure(cutLabel, format.amount(split.bandCut))}
            {#if split.kind === "preview"}
              {@render figure($content.units.value, format.number(split.units))}
            {/if}
          </dl>
          {#if split.own}
            <div class="flex items-center justify-between gap-3 text-sm">
              <div class="flex min-w-0 flex-col">
                <span class="font-medium">{$content.own}</span>
                {#if reasons.length > 0}
                  <MetaLine class="text-xs text-muted">
                    {#each reasons as reason (reason)}<MetaItem>{reason}</MetaItem>{/each}
                  </MetaLine>
                {/if}
              </div>
              <span class="text-lg font-semibold tabular-nums">
                {format.amount(split.own.amount)}
              </span>
            </div>
            {#if split.kind === "preview" && split.own.othersFirst}
              <p class="text-xs text-muted">{$content.othersFirst}</p>
            {/if}
            {#if split.kind === "settled" && split.own.toInvoice}
              <Link href={`${resolve("/finances")}?view=shares`} variant="accent" class="text-sm">
                {$content.submitInvoice}
              </Link>
            {/if}
          {:else}
            <p class="text-sm text-muted">{$content.noShare}</p>
          {/if}
          {#if split.shortfall > 0}
            <Message tone="warning" live={false}>
              {$content.shortfall({ amount: format.amount(split.shortfall) })}
            </Message>
          {/if}
        </section>
      {:else if !over && (tour || !closed)}
        <section
          aria-labelledby={expected ? headingId : undefined}
          class="flex flex-col gap-1 border-t border-border pt-4 text-sm text-muted"
        >
          {#if expected}
            <h3 id={headingId}>
              {expected.agreed ? $content.agreedShare : $content.expectedShare.label}
            </h3>
            {#if expected.amount === null}
              <p class="text-base text-text">{$content.expectedShare.open}</p>
            {:else}
              <p class="text-lg font-semibold text-text tabular-nums">
                {format.amount(expected.amount)}
              </p>
              {#if tour}<p>{$content.onlyThisGig}</p>{/if}
              {#if !expected.agreed}<p>{$content.expectedShare.hint}</p>{/if}
            {/if}
          {/if}
          <p>{tour ? $content.later.tour : $content.later.gig}</p>
        </section>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}{/snippet}
</Section>
