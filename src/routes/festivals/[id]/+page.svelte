<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import ContactsCard from "#lib/contact/components/ContactsCard.svelte";
  import FestivalFields from "#lib/festival/components/FestivalFields.svelte";
  import { festivalLabel } from "#lib/festival/festival.js";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";

  let { data, form } = $props();

  const content = useIntlayer("FestivalPage");
  const format = useFormat();
  const title = $derived(festivalLabel(data.festival));
</script>

<svelte:head>
  <title>{title} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <div>
    <Link
      href={resolve("/festivals")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {$content.allFestivals}</Link
    >
    <PageTitle>{title}</PageTitle>
    <p class="text-sm text-muted">
      {format.dayRange(data.festival.startDate, data.festival.endDate)}{data.festival.venue
        ? ` · ${data.festival.venue.name}`
        : ""}
    </p>
  </div>
  <Card padding="lg">
    <SectionForm action="?/update">
      <FestivalFields
        festival={data.festival}
        venues={data.venues}
        values={form?.section === "festival" ? form.values : undefined}
        errors={sectionErrors(form, "festival")}
      />
      {#snippet extra()}
        <div class="mr-auto">
          <ConfirmButton
            message={$content.deleteConfirm}
            label={$content.deleteFestival}
            formaction="?/delete"
          />
        </div>
      {/snippet}
    </SectionForm>
  </Card>
  <ContactsCard
    owner={{ kind: "festival", id: data.festival.id }}
    contacts={data.festival.contacts}
    choices={data.contactChoices}
    errors={sectionErrors(form, "contacts")}
  />
  {#if data.festival.gigs.length > 0}
    <section>
      <h2 class="mb-2 px-1 text-sm font-semibold text-muted">{$content.gigs}</h2>
      <Card divided>
        {#each data.festival.gigs as gig (gig.id)}
          <a
            href={resolve("/gigs/[id]", { id: gig.id })}
            class="flex items-center gap-3 px-5 py-3 hover:bg-surface-2"
          >
            <span class="w-28 text-sm text-muted tabular-nums">{format.date(gig.date)}</span>
            <span class="flex-1 font-medium">{gig.title}</span>
            <StatusChip status={displayStatus(gig, todayIso())} />
          </a>
        {/each}
      </Card>
    </section>
  {/if}
</Page>
