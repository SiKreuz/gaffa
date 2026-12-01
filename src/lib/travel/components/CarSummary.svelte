<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { Car } from "../car.types";
  import { burnsFuel } from "../travel";

  let { car }: { car: Car } = $props();

  const content = useIntlayer("CarSummary");
  const format = useFormat();

  const consumption = $derived(
    burnsFuel(car.fuel) ? $content.consumption : $content.electricConsumption,
  );
  const parts = $derived(
    [
      $content.fuelType[car.fuel].value,
      consumption({ value: format.number(car.consumption) }).value,
      car.electricityPrice === null
        ? null
        : $content.electricityPrice({ value: format.money(car.electricityPrice) }).value,
      car.ratePerKm === null
        ? null
        : $content.ratePerKm({ value: format.money(car.ratePerKm) }).value,
      car.seats === null ? null : $content.seatCount(car.seats).value,
    ].filter((part) => part !== null),
  );
</script>

{parts.join(" · ")}
