<script lang="ts">
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigChoice } from "#lib/gig/gig.types.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId, TourId } from "#lib/ids.js";
  import type { Tour } from "#lib/tour/tour.types.js";

  import type { EntryScopeKind } from "../entryScope";
  import { gigPlace } from "../finance";
  import type { SuggestedScope } from "../finance.types";

  let {
    scopes,
    gigs,
    tours,
    errors,
    suggested = null,
  }: {
    scopes: readonly EntryScopeKind[];
    gigs: GigChoice[];
    tours: Tour[];
    errors: Record<string, string>;
    suggested?: SuggestedScope | null;
  } = $props();

  const content = useIntlayer("EntryScopePicker");
  const format = useFormat();

  const gigOptions = $derived(
    gigs.map((gig) => ({ value: gig.id, label: gigPlace(gig), detail: format.date(gig.date) })),
  );
  const tourOptions = $derived(tours.map((tour) => ({ value: tour.id, label: tour.name })));

  const suggestedKind = $derived<EntryScopeKind>(suggested?.kind ?? "gig");
  const suggestedGig = $derived(suggested?.kind === "gig" ? suggested.gigId : null);
  const suggestedTour = $derived(suggested?.kind === "tour" ? suggested.tourId : null);

  let scope = $derived(suggestedKind);
  let gigId = $derived<GigId | null>(suggestedGig);
  let tourId = $derived<TourId | null>(suggestedTour);
</script>

<div class="flex flex-col gap-3">
  <SegmentedControl label={$content.scope} size="sm" class="self-start">
    {#each scopes as kind (kind)}
      <SegmentedItem active={scope === kind} onclick={() => (scope = kind)}>
        {$content.scopes[kind]}
      </SegmentedItem>
    {/each}
  </SegmentedControl>
  <input type="hidden" name="scope" value={scope} />
  {#if scope === "gig"}
    <Field label={$content.gig} error={errors.gigId}>
      <Combobox
        options={gigOptions}
        bind:value={gigId}
        name="gigId"
        placeholder={$content.pickGig.value}
        searchLabel={$content.searchGig.value}
        emptyText={$content.noGig.value}
        title={$content.pickGig.value}
        closeLabel={$content.close.value}
      />
    </Field>
  {:else if scope === "tour"}
    <Field label={$content.tour} error={errors.tourId}>
      <Combobox
        options={tourOptions}
        bind:value={tourId}
        name="tourId"
        placeholder={$content.pickTour.value}
        searchLabel={$content.searchTour.value}
        emptyText={$content.noTour.value}
        title={$content.pickTour.value}
        closeLabel={$content.close.value}
      />
    </Field>
  {/if}
</div>
