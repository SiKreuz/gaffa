<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft, Pencil } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import TourSettlementSection from "#lib/finance/components/TourSettlementSection.svelte";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import TourStopList from "#lib/tour/components/TourStopList.svelte";
  import TourTravelSection from "#lib/tour/components/TourTravelSection.svelte";
  import { tourLegs, tourTotals } from "#lib/tour/tour.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  let editing = $state(false);
  let editingTravel = $state(false);
  let editingSettlement = $state(false);

  const content = useIntlayer("TourPage");
  const format = useFormat();

  const tour = $derived(data.tour);
  const legs = $derived(tourLegs(tour.stops, data.settings));
  const totals = $derived(tourTotals(legs));
  const updateErrors = $derived(sectionErrors(form, "update"));
  const travelErrors = $derived(sectionErrors(form, "travel"));
  const settlementErrors = $derived(sectionErrors(form, "settlement"));
  const entryDate = $derived(data.books.gigs[0]?.date ?? todayIso());
</script>

<svelte:head>
  <title>{tour.name} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <div>
    <div class="mb-3 flex items-center justify-between gap-3">
      <Link
        href={resolve("/tours")}
        variant="quiet"
        muted
        class="inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft class="size-4" />
        {$content.allTours}
      </Link>
      {#if !editing && allowed("edit")}
        <Button size="md" onclick={() => (editing = true)}>
          <Pencil />
          {$content.edit}
        </Button>
      {/if}
    </div>
    {#if editing}
      <Card padding="lg">
        <SectionForm
          action="?/update"
          onsaved={() => (editing = false)}
          oncancel={() => (editing = false)}
        >
          {#if updateErrors._}
            <Message tone="danger">{updateErrors._}</Message>
          {/if}
          <Field label={$content.tourName} error={updateErrors.name}>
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
      <PageTitle>{tour.name}</PageTitle>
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
    </div>

    <TourStopList {legs} />
  {:else}
    <p class="text-sm text-muted">
      {$content.noGigs}
    </p>
  {/if}

  <TourSettlementSection
    books={data.books}
    date={entryDate}
    today={todayIso()}
    people={data.people}
    userId={data.user?.id}
    errors={settlementErrors}
    members={data.members}
    settings={data.settings}
    bookedCleared={form !== null && "bookedCleared" in form}
    bind:editing={editingSettlement}
  />
</Page>
