<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ChevronRight, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CarFields from "#lib/travel/components/CarFields.svelte";
  import CarIcon from "#lib/travel/components/CarIcon.svelte";
  import CarSummary from "#lib/travel/components/CarSummary.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("CarsPage");
</script>

<svelte:head>
  <title>{$content.cars} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <PageTitle>{$content.cars}</PageTitle>
    {#if !creating && !form && allowed("logistics")}
      <Button variant="primary" onclick={() => (creating = true)}>
        <Plus />
        {$content.newCar}
      </Button>
    {/if}
  </div>

  {#if creating || form}
    <Card padding="lg">
      <form method="POST" action="?/create" {@attach enhance()} class="flex flex-col gap-4">
        <CarFields values={form?.values} errors={form?.errors ?? {}} />
        <div class="flex justify-end gap-2">
          <Button href={resolve("/cars")} onclick={() => (creating = false)}>
            {$content.cancel}
          </Button>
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
          <IconTile size="md"><CarIcon fuel={car.fuel} /></IconTile>
          <div class="min-w-0 flex-1">
            <div class="font-medium">{car.name}</div>
            <div class="text-sm text-muted"><CarSummary {car} /></div>
          </div>
          <ChevronRight class="size-4 text-muted" />
        </a>
      {/each}
    </Card>
  {:else if !creating}
    <p class="text-sm text-muted">{$content.noCars}</p>
  {/if}
</div>
