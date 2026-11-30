<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Car as CarIcon, ChevronRight, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import CarFields from "#lib/travel/components/CarFields.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("CarsPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{$content.cars} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <PageTitle>{$content.cars}</PageTitle>
    {#if !creating && !form && allowed("logistics")}
      <Button variant="primary" onclick={() => (creating = true)}><Plus /> {$content.newCar}</Button
      >
    {/if}
  </div>

  {#if creating || form}
    <Card padding="lg">
      <form method="POST" action="?/create" use:enhance class="flex flex-col gap-4">
        <CarFields values={form?.values} errors={form?.errors ?? {}} />
        <div class="flex justify-end gap-2">
          <Button href={resolve("/cars")} onclick={() => (creating = false)}
            >{$content.cancel}</Button
          >
          <Button type="submit" variant="primary">{$content.create}</Button>
        </div>
      </form>
    </Card>
  {/if}

  {#if data.cars.length > 0}
    <Card divided>
      {#each data.cars as car (car.id)}
        <a
          href={resolve("/cars/[id]", { id: car.id })}
          class="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2"
        >
          <IconTile size="md"><CarIcon /></IconTile>
          <div class="min-w-0 flex-1">
            <div class="font-medium">{car.name}</div>
            <div class="text-sm text-muted">
              {[
                $content.fuelType[car.fuel].value,
                $content.consumption({ value: format.number(car.consumption) }).value,
                car.ratePerKm === null
                  ? null
                  : $content.ratePerKm({ value: format.money(car.ratePerKm) }).value,
                car.seats === null ? null : $content.seats(car.seats).value,
              ]
                .filter((part) => part !== null)
                .join(" · ")}
            </div>
          </div>
          <ChevronRight class="size-4 text-muted" />
        </a>
      {/each}
    </Card>
  {:else if !creating}
    <p class="text-sm text-muted">{$content.noCars}</p>
  {/if}
</div>
