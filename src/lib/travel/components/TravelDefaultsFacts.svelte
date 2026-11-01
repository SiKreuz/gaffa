<script lang="ts">
  import Fact from "#lib/components/Fact.svelte";
  import { formatNumber } from "#lib/format.js";
  import { fuelTypes } from "#lib/labels.js";

  import type { Car } from "../car.types";
  import { fuelsInUse, scarceSeats } from "../travel";
  import type { FuelPrices } from "../travel";

  let {
    cars,
    people,
    prices,
    customPrice,
  }: { cars: Car[]; people: number; prices: FuelPrices; customPrice: boolean } = $props();

  const seats = $derived(scarceSeats(cars, people));
  const fuels = $derived(fuelsInUse(cars));
</script>

<Fact label="Personen">{people}</Fact>
<Fact label="Autos">
  {cars.length > 0 ? cars.map((car) => car.name).join(", ") : "keine"}
  {#if seats !== null}
    <span class="block text-xs text-warning">nur {seats} Sitzplätze</span>
  {/if}
</Fact>
<Fact label="Spritpreis">
  {fuels.map((fuel) => `${fuelTypes[fuel]} ${formatNumber(prices[fuel])}`).join(" · ")} €/l{customPrice
    ? " (angepasst)"
    : ""}
</Fact>
