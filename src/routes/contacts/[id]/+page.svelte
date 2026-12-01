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
  {#if data.contact.gigs.length > 0}
    <section>
      <h2 class="mb-2 px-1 text-sm font-semibold text-muted">{$content.gigs}</h2>
      <Card divided>
        {#each data.contact.gigs as gig (gig.id)}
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
