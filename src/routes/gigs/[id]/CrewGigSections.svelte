<script lang="ts">
  import FilesSection from "#lib/attachment/components/FilesSection.svelte";
  import DealSection from "#lib/deal/components/DealSection.svelte";
  import CrewSettlementSection from "#lib/finance/components/CrewSettlementSection.svelte";
  import OwnEntriesSection from "#lib/finance/components/OwnEntriesSection.svelte";
  import { sectionErrors } from "#lib/forms.js";
  import GigSectionGroup from "#lib/gig/components/GigSectionGroup.svelte";
  import LineupSection from "#lib/gig/components/LineupSection.svelte";
  import TimetableSection from "#lib/gig/components/TimetableSection.svelte";
  import VenueContactsSection from "#lib/gig/components/VenueContactsSection.svelte";
  import { showStart } from "#lib/gig/daysheet.js";
  import { crewGroups, emptySections } from "#lib/gig/sections.js";
  import type { GigSectionId } from "#lib/gig/sections.js";
  import { isClosed } from "#lib/gig/status.js";
  import AccommodationSection from "#lib/hospitality/components/AccommodationSection.svelte";
  import HospitalitySection from "#lib/hospitality/components/HospitalitySection.svelte";
  import SetlistSection from "#lib/song/components/SetlistSection.svelte";
  import { songCount } from "#lib/song/song.js";
  import TechSection from "#lib/tech/components/TechSection.svelte";
  import CrewTravelSection from "#lib/travel/components/CrewTravelSection.svelte";

  import type { ActionData, PageData } from "./$types";

  let { data, form }: { data: Extract<PageData, { view: "crew" }>; form: ActionData } = $props();

  const gig = $derived(data.gig);
  const counts = $derived({
    songs: songCount(data.setlist),
    files: data.files.length,
    entries: data.entries.length,
  });
  const groups = $derived(crewGroups(emptySections(gig, counts)));
  const noErrors = {};
  let editingEntries = $state(false);
</script>

{#snippet section(id: GigSectionId)}
  {#if id === "timetable"}
    <TimetableSection timetable={gig.timetable} errors={noErrors} />
  {:else if id === "setlist"}
    <SetlistSection
      gigId={gig.id}
      timetable={gig.timetable}
      setlist={data.setlist}
      errors={noErrors}
    />
  {:else if id === "lineup"}
    <LineupSection
      lineup={gig.lineup}
      headliner={gig.headliner}
      bandName={data.branding.bandName}
      showTime={showStart(gig.timetable)}
      errors={noErrors}
    />
  {:else if id === "contacts"}
    <VenueContactsSection venue={gig.venue} linked={gig.contacts} contacts={[]} errors={noErrors} />
  {:else if id === "tech"}
    <TechSection tech={gig.tech} crew={[]} errors={noErrors} />
  {:else if id === "hospitality"}
    <HospitalitySection hospitality={gig.hospitality} errors={noErrors} />
  {:else if id === "accommodation"}
    <AccommodationSection
      accommodation={gig.accommodation}
      coming={gig.coming}
      members={data.people}
      userId={data.user?.id}
      errors={sectionErrors(form, "accommodation")}
    />
  {:else if id === "files"}
    <FilesSection owner={{ gigId: gig.id }} files={data.files} />
  {:else if id === "deal"}
    <DealSection
      deal={gig.deal}
      capacity={gig.venue?.capacity ?? null}
      travel={gig.figures.travel}
      support={gig.figures.support}
      people={gig.figures.people}
      errors={noErrors}
    />
  {:else if id === "settlement"}
    <CrewSettlementSection settlement={data.settlement} closed={isClosed(gig.basics.status)} />
    <OwnEntriesSection
      entries={data.entries}
      date={gig.basics.date}
      userId={data.user?.id}
      locked={gig.settled}
      errors={sectionErrors(form, "settlement")}
      bind:editing={editingEntries}
    />
  {:else if id === "travel"}
    <CrewTravelSection
      travel={gig.travel}
      venue={gig.venue}
      cost={gig.figures.travel}
      roundTrip={gig.figures.roundTrip}
      members={data.people}
      coming={gig.coming}
      userId={data.user?.id}
      errors={sectionErrors(form, "travel")}
    />
  {/if}
{/snippet}

<div class="flex flex-col gap-8">
  {#each groups as group (group.id)}
    <GigSectionGroup id={group.id}>
      {#each group.sections as id (id)}
        {@render section(id)}
      {/each}
    </GigSectionGroup>
  {/each}
</div>
