<script lang="ts">
  import { resolve } from "$app/paths";
  import Breadcrumbs from "@gaffa/ui/Breadcrumbs.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import { festivalLabel } from "#lib/festival/festival.js";
  import { timeNow, todayIso } from "#lib/format.js";
  import CrewDropOut from "#lib/gig/components/CrewDropOut.svelte";
  import GigAttendance from "#lib/gig/components/GigAttendance.svelte";
  import GigDateTile from "#lib/gig/components/GigDateTile.svelte";
  import GigNote from "#lib/gig/components/GigNote.svelte";
  import NextUpCard from "#lib/gig/components/NextUpCard.svelte";
  import { nextUp } from "#lib/gig/daysheet.js";
  import { displayStatus, lastDay } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { postalAddress } from "#lib/venue/venue.js";

  import type { ActionData, PageData } from "./$types";
  import CrewGigSections from "./CrewGigSections.svelte";

  let { data, form }: { data: Extract<PageData, { view: "crew" }>; form: ActionData } = $props();

  const content = useIntlayer("CrewGigPage");
  const format = useFormat();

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
          <StatusChip status={displayStatus({ ...gig.basics, settled: gig.settled }, today)} />
          <PageTitle>{gig.basics.title}</PageTitle>
          <time datetime={gig.basics.date} class="text-muted tabular-nums">
            {format.date(gig.basics.date)}
          </time>
          {#if gig.festival}
            <span class="text-muted">{$content.atFestival} {festivalLabel(gig.festival)}</span>
          {/if}
          {#if gig.venue}
            <span class="text-muted">
              {gig.venue.name}{gig.venue.city ? `, ${gig.venue.city}` : ""}
            </span>
          {/if}
          {#if gig.basics.status === "pending" && lastDay(gig.basics) >= today}
            <span class="text-muted">{$content.bandUndecided}</span>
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

    {#if data.ownAnswer}
      <CrewDropOut gigId={gig.id} answer={data.ownAnswer.answer} />
    {/if}
    <GigAttendance members={data.members} answers={gig.answers} />
    <GigNote notes={gig.basics.notes} />

    <CrewGigSections {data} {form} />
  </div>
{/key}
