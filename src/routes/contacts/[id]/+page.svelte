<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Page from "@gaffa/ui/Page.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import ContactAssignments from "#lib/contact/components/ContactAssignments.svelte";
  import ContactEdit from "#lib/contact/components/ContactEdit.svelte";
  import { todayIso } from "#lib/format.js";
  import { sectionErrors } from "#lib/forms.js";
  import EntityGigList from "#lib/gig/components/EntityGigList.svelte";
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";

  let { data, form } = $props();

  const content = useIntlayer("ContactPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{data.contact.name} · Gaffa</title>
</svelte:head>

<Page width="reading">
  <ContactEdit
    contact={data.contact}
    back={{ href: resolve("/contacts"), label: $content.back.value }}
    errors={sectionErrors(form, "contact")}
  />
  <ContactAssignments
    assignments={data.contact.assignments}
    venues={data.venues}
    acts={data.acts}
    festivals={data.festivals}
    errors={sectionErrors(form, "assignments")}
  />
  <EntityGigList title={$content.gigs} gigs={data.contact.gigs} />
</Page>
