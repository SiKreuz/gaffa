<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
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
  import { displayStatus } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";

  let { data, form } = $props();

  const content = useIntlayer("ActPage");
  const format = useFormat();
</script>

<svelte:head>
  <title>{data.act.name} · Gaffa</title>
</svelte:head>

{#snippet gigList(title: string, gigs: ActGig[])}
  {#if gigs.length > 0}
    <section>
      <h2 class="mb-2 px-1 text-sm font-semibold text-muted">{title}</h2>
      <Card divided>
        {#each gigs as gig (gig.id)}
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
    </section>
  {/if}
{/snippet}

<div class="mx-auto flex max-w-3xl flex-col gap-6">
  <div>
    <Link
      href={resolve("/acts")}
      variant="quiet"
      muted
      class="mb-3 inline-flex items-center gap-1 text-sm"
      ><ArrowLeft class="size-4" /> {$content.allActs}</Link
    >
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
    values={form?.section === "contacts" ? form.values : undefined}
    errors={sectionErrors(form, "contacts")}
  />
  {@render gigList(
    $content.headlined({ count: data.act.headlined.length }).value,
    data.act.headlined,
  )}
  {@render gigList(
    $content.supported({ count: data.act.supported.length }).value,
    data.act.supported,
  )}
</div>
