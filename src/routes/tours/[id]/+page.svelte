<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { ArrowLeft, House, LoaderCircle, Pencil, Route } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import Field from "#lib/components/Field.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import TourTravelSection from "#lib/tour/components/TourTravelSection.svelte";
  import { tourLegs, tourTotals } from "#lib/tour/tour.js";
  import type { TourStop } from "#lib/tour/tour.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  let editing = $state(false);
  let routing = $state(false);
  let editingTravel = $state(false);

  const content = useIntlayer("TourPage");
  const format = useFormat();

  const tour = $derived(data.tour);
  const originName = (stop: TourStop | null) =>
    stop ? (stop.venue?.name ?? stop.title) : $content.home.value;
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
    <a
      href={resolve("/tours")}
      class="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-text"
      ><ArrowLeft class="size-4" /> {$content.allTours}</a
    >
    {#if editing}
      <div class="card p-5 sm:p-6">
        <SectionForm
          action="?/update"
          onsaved={() => (editing = false)}
          oncancel={() => (editing = false)}
        >
          <Field id="name" label={$content.tourName} error={nameError}>
            <input id="name" name="name" class="input" value={tour.name} required />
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
      </div>
    {:else}
      <div class="flex flex-wrap items-center gap-3">
        <h1 class="flex-1 text-2xl font-semibold tracking-tight">{tour.name}</h1>
        {#if allowed("edit")}
          <button type="button" class="btn h-9 btn-ghost px-3" onclick={() => (editing = true)}>
            <Pencil class="size-3.5" />
            {$content.edit}
          </button>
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
      <form
        method="POST"
        action="?/route"
        use:enhance={() => {
          routing = true;
          return async ({ update }) => {
            await update();
            routing = false;
          };
        }}
      >
        <button type="submit" class="btn h-9 btn-ghost px-3" disabled={routing || !allowed("edit")}>
          {#if routing}<LoaderCircle class="size-4 animate-spin" />{:else}<Route
              class="size-4"
            />{/if}
          {$content.routeAll}
        </button>
      </form>
    </div>
    {#if routeError}<p class="text-sm text-danger">{routeError}</p>{/if}

    <ol class="divide-y divide-border overflow-hidden card">
      {#each legs as leg (leg.stop.id)}
        <li class="flex flex-col gap-1 px-5 py-3.5">
          <div class="flex flex-wrap items-center gap-3">
            <span class="w-24 text-sm text-muted tabular-nums">{format.date(leg.stop.date)}</span>
            <a
              href={resolve("/gigs/[id]", { id: leg.stop.id })}
              class="min-w-0 flex-1 truncate font-medium hover:underline">{leg.stop.title}</a
            >
            {#if leg.stop.ownTravel}
              <span class="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted"
                >{$content.ownTravel}</span
              >
            {/if}
            <StatusChip status={leg.stop.status} />
          </div>
          <div class="flex flex-wrap gap-x-4 text-sm text-muted sm:pl-27">
            <span>
              {$content.from({ origin: originName(leg.from) })}{leg.stop.distanceKm === null
                ? ` · ${$content.distanceMissing.value}`
                : ` · ${format.number(leg.stop.distanceKm)} km`}
            </span>
            {#if leg.returnsHome}
              <span class="flex items-center gap-1">
                <House class="size-3.5" />
                {leg.stop.returnKm === null
                  ? $content.returnMissing
                  : $content.kmHome({ km: format.number(leg.stop.returnKm) })}
              </span>
            {/if}
            <span class="ml-auto font-medium text-text">{format.money(leg.cost)}</span>
          </div>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="text-sm text-muted">
      {$content.noGigs}
    </p>
  {/if}
</div>
