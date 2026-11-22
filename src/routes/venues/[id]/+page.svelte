<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import FilesSection from "#lib/attachment/components/FilesSection.svelte";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import ContactsCard from "#lib/contact/components/ContactsCard.svelte";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";
  import VenueFields from "#lib/venue/components/VenueFields.svelte";

  let { data, form } = $props();

  const content = useIntlayer("VenuePage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{data.venue.name} · Gaffa</title>
</svelte:head>

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <div>
    <Link
      href={resolve("/venues")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {$content.allVenues}</Link
    >
    <PageTitle>{data.venue.name}</PageTitle>
  </div>
  <Card padding="lg">
    <SectionForm action="?/update">
      <VenueFields venue={data.venue} errors={sectionErrors(form, "venue")} />
      {#snippet extra()}
        <div class="mr-auto">
          <ConfirmButton
            message={$content.deleteConfirm}
            label={$content.deleteVenue}
            formaction="?/delete"
          />
        </div>
      {/snippet}
    </SectionForm>
  </Card>
  <ContactsCard
    owner={{ kind: "venue", id: data.venue.id }}
    contacts={data.venue.contacts}
    values={form?.section === "contacts" ? form.values : undefined}
    errors={sectionErrors(form, "contacts")}
  />
  <FilesSection owner={{ venueId: data.venue.id }} files={data.files} />
  {#if data.venue.gigs.length > 0}
    <section>
      <h2 class="mb-2 px-1 text-sm font-semibold text-muted">{$content.gigsHere}</h2>
      <Card divided>
        {#each data.venue.gigs as gig (gig.id)}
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
</div>
