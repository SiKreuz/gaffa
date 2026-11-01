<script lang="ts">
  import { Car as CarIcon } from "@lucide/svelte";

  import Section from "#lib/components/Section.svelte";
  import type { Car } from "#lib/travel/car.types.js";
  import TravelDefaultsFacts from "#lib/travel/components/TravelDefaultsFacts.svelte";
  import TravelDefaultsFields from "#lib/travel/components/TravelDefaultsFields.svelte";
  import { effectiveTravelSettings } from "#lib/travel/travel.js";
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

  const { people, prices } = $derived(effectiveTravelSettings(travel, settings));
  const customPrice = $derived(travel.petrolPrice !== null || travel.dieselPrice !== null);
</script>

<Section id="travel" title="Fahrt" icon={CarIcon} action="?/travel" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-3">
      <p class="text-xs text-muted">Gilt für alle Gigs der Tour, außer sie haben eigene Werte.</p>
      {#if travel.cars.length === 0}
        <p class="text-sm text-warning">Noch keine Autos für die Tour.</p>
      {/if}
      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        <TravelDefaultsFacts cars={travel.cars} {people} {prices} {customPrice} />
      </dl>
    </div>
  {/snippet}
  {#snippet form()}
    <TravelDefaultsFields defaults={travel} {cars} {settings} {errors} />
  {/snippet}
</Section>
