<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft, ChevronRight } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";
  import CarFields from "#lib/travel/components/CarFields.svelte";

  let { data, form } = $props();

  const content = useIntlayer("CarPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{data.car.name} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <div>
    <Link
      href={resolve("/cars")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {$content.allCars}</Link
    >
    <PageTitle>{data.car.name}</PageTitle>
  </div>

  <Card padding="lg">
    <SectionForm action="?/update">
      <CarFields
        car={data.car}
        values={form?.section === "car" ? form.values : undefined}
        errors={sectionErrors(form, "car")}
      />
      {#snippet extra()}
        <div class="mr-auto">
          <ConfirmButton
            message={$content.deleteConfirm}
            label={$content.deleteCar}
            formaction="?/delete"
          />
        </div>
      {/snippet}
    </SectionForm>
  </Card>

  <section>
    <h2 class="mb-2 px-1 text-sm font-semibold text-muted">
      {$content.tours({ count: data.car.tours.length })}
    </h2>
    {#if data.car.tours.length > 0}
      <Card divided>
        {#each data.car.tours as tour (tour.id)}
          <a
            href={resolve("/tours/[id]", { id: tour.id })}
            class="flex items-center gap-3 px-5 py-3 hover:bg-surface-2"
          >
            <span class="min-w-0 flex-1 font-medium">{tour.name}</span>
            <ChevronRight class="size-4 text-muted" />
          </a>
        {/each}
      </Card>
    {:else}
      <p class="px-1 text-sm text-muted">{$content.noTours}</p>
    {/if}
  </section>

  <section>
    <h2 class="mb-2 px-1 text-sm font-semibold text-muted">
      {$content.gigs({ count: data.car.gigs.length })}
    </h2>
    {#if data.car.gigs.length > 0}
      <Card divided>
        {#each data.car.gigs as gig (gig.id)}
          <a
            href={resolve("/gigs/[id]", { id: gig.id })}
            class="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 hover:bg-surface-2"
          >
            <span class="w-28 text-sm text-muted tabular-nums">{format.date(gig.date)}</span>
            <span class="min-w-0 flex-1">
              <span class="font-medium">{gig.title}</span>
              <span class="text-sm text-muted">
                · {gig.venue
                  ? [gig.venue.name, gig.venue.city].filter(Boolean).join(", ")
                  : $content.venueOpen}
              </span>
            </span>
            <StatusChip status={displayStatus(gig, todayIso())} />
          </a>
        {/each}
      </Card>
    {:else}
      <p class="px-1 text-sm text-muted">{$content.noGigs}</p>
    {/if}
  </section>
</Page>
