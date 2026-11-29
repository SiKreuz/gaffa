<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gaffa/ui/Breadcrumbs.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { timeNow, todayIso } from "#lib/format.js";
  import GigDateTile from "#lib/gig/components/GigDateTile.svelte";
  import NextUpCard from "#lib/gig/components/NextUpCard.svelte";
  import { nextUp } from "#lib/gig/daysheet.js";
  import { displayStatus } from "#lib/gig/status.js";
  import { postalAddress } from "#lib/venue/venue.js";

  import type { ActionData, PageData } from "./$types";
  import CrewGigSections from "./CrewGigSections.svelte";

  let { data, form }: { data: Extract<PageData, { view: "crew" }>; form: ActionData } = $props();

  const content = useIntlayer("CrewGigPage");

  const gig = $derived(data.gig);
  const today = todayIso();
  const upNext = $derived(gig.basics.date === today ? nextUp(gig.timetable, timeNow()) : undefined);
  const callable = $derived(
    gig.contacts.find((link) => link.contact.phone !== "")?.contact ?? null,
  );
  const navigationUrl = $derived(
    gig.venue?.address
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          postalAddress(gig.venue),
        )}`
      : null,
  );
</script>

{#key gig.id}
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-4">
      <Breadcrumbs
        label={$content.breadcrumbs}
        items={[{ label: $content.gigs, href: resolve("/") }]}
        current={gig.basics.title}
      />
      <div class="flex flex-wrap items-start gap-4">
        <GigDateTile date={gig.basics.date} />
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <StatusChip status={displayStatus(gig.basics, today)} />
          <PageTitle>{gig.basics.title}</PageTitle>
          {#if gig.venue}
            <span class="text-muted">
              {gig.venue.name}{gig.venue.city ? `, ${gig.venue.city}` : ""}
            </span>
          {/if}
        </div>
      </div>
    </div>

    {#if upNext}
      <NextUpCard
        entry={upNext.entry}
        minutes={upNext.minutes}
        {navigationUrl}
        contact={callable}
      />
    {/if}

    <CrewGigSections {data} {form} />
  </div>
{/key}
