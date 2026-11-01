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
    muted = false,
  }: {
    cars: Car[];
    people: number | null;
    prices: FuelPrices;
    customPrice: boolean;
    muted?: boolean;
  } = $props();

  const seats = $derived(people === null ? null : scarceSeats(cars, people));
  const fuels = $derived(fuelsInUse(cars));
</script>

{#if people !== null}
  <Fact label="Personen" {muted}>{people}</Fact>
{/if}
<Fact label="Autos" {muted}>
  {cars.length > 0 ? cars.map((car) => car.name).join(", ") : "keine"}
  {#if seats !== null}
    <span class="block text-xs text-warning">nur {seats} Sitzplätze</span>
  {/if}
</Fact>
<Fact label="Spritpreis" {muted}>
  {fuels.map((fuel) => `${fuelTypes[fuel]} ${formatNumber(prices[fuel])}`).join(" · ")} €/l{customPrice
    ? " (angepasst)"
    : ""}
</Fact>
