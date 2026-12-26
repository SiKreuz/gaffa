<script lang="ts">
  import { Car, CarZap } from "@lucide/svelte";

  import type { FuelType } from "#lib/enums.js";

  import { burnsFuel } from "../travel";

  let { fuel }: { fuel: FuelType } = $props();

  const Icon = $derived(burnsFuel(fuel) ? Car : CarZap);
</script>

<Icon />
