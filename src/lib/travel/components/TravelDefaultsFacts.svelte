<script lang="ts">
  import Fact from "@gaffa/ui/Fact.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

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

  const content = useIntlayer("TravelDefaultsFacts");
  const format = useFormat();

  const seats = $derived(people === null ? null : scarceSeats(cars, people));
  const fuels = $derived(fuelsInUse(cars));
</script>

{#if people !== null}
  <Fact label={$content.people} {muted}>{people}</Fact>
{/if}
<Fact label={$content.cars} {muted}>
  {cars.length > 0 ? cars.map((car) => car.name).join(", ") : $content.noCars}
  {#if seats !== null}
    <span class="block text-xs text-warning">{$content.onlySeats({ seats })}</span>
  {/if}
</Fact>
{#if fuels.length > 0}
  <Fact label={$content.fuelPrice} {muted}>
    {fuels.map((fuel) => `${$content.fuelType[fuel]} ${format.number(prices[fuel])}`).join(" · ")} €/l{customPrice
      ? ` ${$content.customPrice}`
      : ""}
  </Fact>
{/if}
