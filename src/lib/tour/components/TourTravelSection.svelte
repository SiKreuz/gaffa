<script lang="ts">
  import FactList from "@gigorga/ui/FactList.svelte";
  import { Car as CarIcon } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import type { Car } from "#lib/travel/car.types.js";
  import TravelDefaultsFacts from "#lib/travel/components/TravelDefaultsFacts.svelte";
  import TravelDefaultsFields from "#lib/travel/components/TravelDefaultsFields.svelte";
  import { fuelPrices } from "#lib/travel/travel.js";
  import type { TravelSettings } from "#lib/travel/travel.js";
  import type { TravelDefaults } from "#lib/travel/travel.types.js";

  let {
    travel,
    cars,
    settings,
    errors,
    editing = $bindable(false),
  }: {
    travel: TravelDefaults;
    cars: Car[];
    settings: TravelSettings;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("TourTravelSection");
  const prices = $derived(fuelPrices(travel, settings));
  const customPrice = $derived(travel.petrolPrice !== null || travel.dieselPrice !== null);
</script>

<Section id="travel" title={$content.title} icon={CarIcon} action="?/travel" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-3">
      <p class="text-xs text-muted">{$content.appliesToAllGigs}</p>
      {#if travel.cars.length === 0}
        <p class="text-sm text-warning">{$content.noCars}</p>
      {/if}
      <FactList>
        <TravelDefaultsFacts cars={travel.cars} people={null} {prices} {customPrice} />
      </FactList>
    </div>
  {/snippet}
  {#snippet form()}
    <TravelDefaultsFields defaults={travel} {cars} {settings} people={null} {errors} />
  {/snippet}
</Section>
