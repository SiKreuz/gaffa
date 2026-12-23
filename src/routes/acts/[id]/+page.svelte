<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActGig } from "#lib/act/act.types.js";
  import ActFields from "#lib/act/components/ActFields.svelte";
  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import ContactsCard from "#lib/contact/components/ContactsCard.svelte";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import EntityGigList from "#lib/gig/components/EntityGigList.svelte";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";

  let { data, form } = $props();

  const content = useIntlayer("ActPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{data.act.name} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <div>
    <Link
      href={resolve("/acts")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
    >
      <ArrowLeft class="size-4" />
      {$content.allActs}
    </Link>
    <PageTitle>{data.act.name}</PageTitle>
  </div>
  <Card padding="lg">
    <SectionForm action="?/update">
      <ActFields
        act={data.act}
        values={form?.section === "act" ? form.values : undefined}
        errors={sectionErrors(form, "act")}
      />
      {#snippet extra()}
        <div class="mr-auto">
          <ConfirmButton
            message={$content.deleteConfirm}
            label={$content.deleteAct}
            formaction="?/delete"
          />
        </div>
      {/snippet}
    </SectionForm>
  </Card>
  <ContactsCard
    owner={{ kind: "act", id: data.act.id }}
    contacts={data.act.contacts}
    choices={data.contactChoices}
    errors={sectionErrors(form, "contacts")}
  />
  <EntityGigList
    title={$content.headlined({ count: data.act.headlined.length }).value}
    gigs={data.act.headlined}
  />
  <EntityGigList
    title={$content.supported({ count: data.act.supported.length }).value}
    gigs={data.act.supported}
  />
</Page>
