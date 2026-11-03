<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Card from "@gigorga/ui/Card.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { ArrowLeft, Pencil } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import TourStopList from "#lib/tour/components/TourStopList.svelte";
  import TourTravelSection from "#lib/tour/components/TourTravelSection.svelte";
  import { tourLegs, tourTotals } from "#lib/tour/tour.js";
  import RouteButton from "#lib/travel/components/RouteButton.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  let editing = $state(false);
  let editingTravel = $state(false);

  const content = useIntlayer("TourPage");
  const format = useFormat();

  const tour = $derived(data.tour);
  const legs = $derived(tourLegs(tour.stops, data.settings));
  const totals = $derived(tourTotals(legs));
  const routeError = $derived(sectionErrors(form, "route")._);
  const nameError = $derived(sectionErrors(form, "update").name);
  const travelErrors = $derived(sectionErrors(form, "travel"));
</script>

<svelte:head>
  <title>{tour.name} · GigOrga</title>
</svelte:head>

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <div>
    <Link
      href={resolve("/tours")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {$content.allTours}</Link
    >
    {#if editing}
      <Card padding="lg">
        <SectionForm
          action="?/update"
          onsaved={() => (editing = false)}
          oncancel={() => (editing = false)}
        >
          <Field label={$content.tourName} error={nameError}>
            <Input name="name" value={tour.name} required />
          </Field>
          {#snippet extra()}
            <div class="mr-auto">
              <ConfirmButton
                message={$content.confirmDelete}
                label={$content.deleteTour}
                formaction="?/delete"
              />
            </div>
          {/snippet}
        </SectionForm>
      </Card>
    {:else}
      <div class="flex flex-wrap items-center gap-3">
        <PageTitle class="flex-1">{tour.name}</PageTitle>
        {#if allowed("edit")}
          <Button size="md" onclick={() => (editing = true)}>
            <Pencil />
            {$content.edit}
          </Button>
        {/if}
      </div>
    {/if}
  </div>

  <TourTravelSection
    travel={tour.travel}
    cars={data.cars}
    settings={data.settings}
    errors={travelErrors}
    bind:editing={editingTravel}
  />

  {#if tour.stops.length > 0}
    <div class="flex flex-wrap items-center gap-3 rounded-xl bg-accent-soft p-4">
      <div class="flex-1">
        <div class="text-lg font-semibold">
          {totals.complete ? format.money(totals.cost) : $content.costIncomplete}
        </div>
        <div class="text-xs text-muted">
          {$content.roundTrip({ km: format.number(totals.km) })}
        </div>
      </div>
      <RouteButton label={$content.routeAll.value} disabled={!allowed("edit")} />
    </div>
    {#if routeError}<Message tone="danger">{routeError}</Message>{/if}

    <TourStopList {legs} />
  {:else}
    <p class="text-sm text-muted">
      {$content.noGigs}
    </p>
  {/if}
</div>
