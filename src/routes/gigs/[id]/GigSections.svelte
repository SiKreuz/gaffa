<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import FilesSection from "#lib/attachment/components/FilesSection.svelte";
  import DealSection from "#lib/deal/components/DealSection.svelte";
  import SettlementSection from "#lib/finance/components/SettlementSection.svelte";
  import { todayIso } from "#lib/format.js";
  import { gigCompany } from "#lib/gig/company.js";
  import EmptySection from "#lib/gig/components/EmptySection.svelte";
  import GigSectionGroup from "#lib/gig/components/GigSectionGroup.svelte";
  import LineupSection from "#lib/gig/components/LineupSection.svelte";
  import TimetableSection from "#lib/gig/components/TimetableSection.svelte";
  import VenueContactsSection from "#lib/gig/components/VenueContactsSection.svelte";
  import { showStart } from "#lib/gig/daysheet.js";
  import type { GigFigures, PlannedFigures } from "#lib/gig/gig.js";
  import {
    editAction,
    emptySections,
    gigSectionGroups,
    showsPlaceholder,
  } from "#lib/gig/sections.js";
  import type { GigSectionId, SectionCounts } from "#lib/gig/sections.js";
  import { isOver } from "#lib/gig/status.js";
  import AccommodationSection from "#lib/hospitality/components/AccommodationSection.svelte";
  import HospitalitySection from "#lib/hospitality/components/HospitalitySection.svelte";
  import SetlistSection from "#lib/song/components/SetlistSection.svelte";
  import TechSection from "#lib/tech/components/TechSection.svelte";
  import CarSeats from "#lib/travel/components/CarSeats.svelte";
  import TravelSection from "#lib/travel/components/TravelSection.svelte";
  import { mayPost } from "#lib/user/access.svelte.js";

  import type { PageData } from "./$types";

  let {
    data,
    figures,
    expected,
    counts,
    errorsFor,
    bookedCleared,
    editing = $bindable(),
  }: {
    data: Extract<PageData, { view: "band" }>;
    figures: GigFigures;
    expected: Omit<PlannedFigures, "people">;
    counts: SectionCounts;
    errorsFor: (section: string) => Record<string, string>;
    bookedCleared: boolean;
    editing: Record<GigSectionId, boolean>;
  } = $props();

  const content = useIntlayer("GigSections");

  const gig = $derived(data.gig);
  const company = $derived(gigCompany(gig, data.members));
  const empty = $derived(emptySections(gig, counts));
  const placeholder = (section: GigSectionId) => showsPlaceholder(section, empty, editing[section]);
</script>

{#snippet section(id: GigSectionId)}
  {#if placeholder(id)}
    <EmptySection
      {id}
      title={$content.sections[id].value}
      editable={mayPost(editAction(id))}
      onadd={() => (editing[id] = true)}
    />
  {:else if id === "timetable"}
    <TimetableSection
      timetable={gig.timetable}
      errors={errorsFor("timetable")}
      bind:editing={editing.timetable}
    />
  {:else if id === "setlist"}
    <SetlistSection
      gigId={gig.id}
      timetable={gig.timetable}
      songs={data.songs}
      setlist={data.setlist}
      sources={data.setlistSources}
      errors={errorsFor("setlist")}
      bind:editing={editing.setlist}
    />
  {:else if id === "lineup"}
    <LineupSection
      lineup={gig.lineup}
      headliner={gig.headliner}
      bandName={data.branding.bandName}
      showTime={showStart(gig.timetable)}
      acts={data.acts}
      errors={errorsFor("lineup")}
      bind:editing={editing.lineup}
    />
  {:else if id === "contacts"}
    <VenueContactsSection
      venue={gig.venue}
      headliner={gig.headliner}
      linked={gig.contacts}
      contacts={data.contacts}
      errors={errorsFor("contacts")}
      bind:editing={editing.contacts}
    />
  {:else if id === "tech"}
    <TechSection
      tech={gig.tech}
      crew={data.crew}
      replies={data.crewReplies}
      errors={errorsFor("tech")}
      bind:editing={editing.tech}
    />
  {:else if id === "hospitality"}
    <HospitalitySection
      hospitality={gig.hospitality}
      errors={errorsFor("hospitality")}
      bind:editing={editing.hospitality}
    />
  {:else if id === "accommodation"}
    <AccommodationSection
      accommodation={gig.accommodation}
      coming={company.coming}
      members={company.people}
      userId={data.user?.id}
      errors={errorsFor("accommodation")}
      bind:editing={editing.accommodation}
    />
  {:else if id === "files"}
    <FilesSection
      owner={{ gigId: gig.id }}
      files={data.files}
      venue={gig.venue ? { id: gig.venue.id, files: data.venueFiles } : undefined}
      bandDocuments={data.bandDocuments}
    />
  {:else if id === "deal"}
    <DealSection
      deal={gig.deal}
      capacity={gig.venue?.capacity ?? null}
      travel={figures.cost}
      support={figures.support}
      people={figures.people}
      errors={errorsFor("deal")}
      bind:editing={editing.deal}
    />
  {:else if id === "settlement"}
    <SettlementSection
      entries={data.ledger}
      {expected}
      lineup={gig.lineup}
      planned={gig.planned}
      date={gig.basics.date}
      people={data.payers}
      userId={data.user?.id}
      errors={errorsFor("settlement")}
      members={data.members}
      played={data.played}
      settings={data.settings}
      settlement={data.settlement}
      tour={gig.tourLeg?.tour ?? null}
      over={isOver(gig.basics, todayIso())}
      locked={gig.settled}
      {bookedCleared}
      bind:editing={editing.settlement}
    />
  {:else}
    <TravelSection
      travel={gig.travel}
      venue={gig.venue}
      leg={gig.tourLeg}
      cars={data.cars}
      settings={data.settings}
      cost={figures.cost}
      people={figures.people}
      prices={figures.prices}
      errors={errorsFor("travel")}
      bind:editing={editing.travel}
    >
      {#snippet seats()}
        <CarSeats
          cars={gig.travel.cars}
          passengers={gig.travel.passengers}
          members={company.people}
          coming={company.coming}
          userId={data.user?.id}
        />
      {/snippet}
    </TravelSection>
  {/if}
{/snippet}

<div class="flex flex-col gap-8">
  {#each gigSectionGroups as group (group.id)}
    <GigSectionGroup id={group.id}>
      {#each group.sections as id (id)}
        {@render section(id)}
      {/each}
    </GigSectionGroup>
  {/each}
</div>
