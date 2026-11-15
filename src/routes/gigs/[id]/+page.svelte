<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import FilesSection from "#lib/attachment/components/FilesSection.svelte";
  import ChecklistSheet from "#lib/checklist/components/ChecklistSheet.svelte";
  import DealSection from "#lib/deal/components/DealSection.svelte";
  import { timeNow, todayIso } from "#lib/format.js";
  import AddSectionChips from "#lib/gig/components/AddSectionChips.svelte";
  import BasicsForm from "#lib/gig/components/BasicsForm.svelte";
  import GigHeader from "#lib/gig/components/GigHeader.svelte";
  import GigSummaryBar from "#lib/gig/components/GigSummaryBar.svelte";
  import LineupSection from "#lib/gig/components/LineupSection.svelte";
  import NextUpCard from "#lib/gig/components/NextUpCard.svelte";
  import TimetableSection from "#lib/gig/components/TimetableSection.svelte";
  import VenueContactsSection from "#lib/gig/components/VenueContactsSection.svelte";
  import { hasAccommodation, hasContacts, hasHospitality, nextUp } from "#lib/gig/daysheet.js";
  import { gigFigures } from "#lib/gig/gig.js";
  import AccommodationSection from "#lib/hospitality/components/AccommodationSection.svelte";
  import HospitalitySection from "#lib/hospitality/components/HospitalitySection.svelte";
  import SetlistSection from "#lib/song/components/SetlistSection.svelte";
  import TechSection from "#lib/tech/components/TechSection.svelte";
  import TravelSection from "#lib/travel/components/TravelSection.svelte";

  let { data, form } = $props();

  const content = useIntlayer("GigPage");

  const gig = $derived(data.gig);
  const { people, prices, cost, net, perPerson, tripKm } = $derived(gigFigures(gig, data.settings));

  let editingBasics = $state(false);
  let editingChecklist = $state(false);
  const editing = $state({
    timetable: false,
    setlist: false,
    contacts: false,
    deal: false,
    travel: false,
    tech: false,
    lineup: false,
    hospitality: false,
    accommodation: false,
    files: false,
  });

  type SectionId = keyof typeof editing;

  const openSection = (section: SectionId) => (editing[section] = true);

  const optional = $derived([
    { id: "contacts" as const, empty: !hasContacts(gig) },
    { id: "setlist" as const, empty: data.setlist.length === 0 },
    { id: "lineup" as const, empty: gig.lineup.length === 0 },
    { id: "hospitality" as const, empty: !hasHospitality(gig.hospitality) },
    { id: "accommodation" as const, empty: !hasAccommodation(gig.accommodation) },
    {
      id: "files" as const,
      empty: [data.files, data.venueFiles, data.bandDocuments].every((list) => list.length === 0),
    },
  ]);
  const shown = (id: SectionId) =>
    editing[id] === true || optional.find((section) => section.id === id)?.empty === false;
  const addable = $derived(
    optional
      .filter((section) => section.empty && editing[section.id] !== true)
      .map((section) => section.id),
  );

  const errorsFor = (section: string) => (form?.section === section ? (form.errors ?? {}) : {});
  const today = todayIso();
  const upNext = $derived(gig.basics.date === today ? nextUp(gig.timetable, timeNow()) : undefined);
  const navigationUrl = $derived(
    gig.venue?.address
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          [gig.venue.address, gig.venue.city].filter(Boolean).join(", "),
        )}`
      : null,
  );
  const callable = $derived(
    gig.contacts.find((link) => link.contact.phone !== "")?.contact ?? null,
  );
</script>

<svelte:head>
  <title>{$content.title({ title: gig.basics.title })}</title>
</svelte:head>

{#key gig.id}
  <div class="flex flex-col gap-5">
    <GigHeader
      id={gig.id}
      basics={gig.basics}
      invoiceStatus={gig.deal.invoiceStatus}
      closure={gig.closure}
      venue={gig.venue}
      tourLeg={gig.tourLeg}
      {today}
      members={data.members}
      rsvps={gig.rsvps}
      userId={data.user?.id}
      editing={editingBasics}
      onedit={() => (editingBasics = true)}
      announcedAt={gig.announcedAt}
      discordReminderDays={data.discordReminderDays}
      answerReminder={data.answerReminder}
      discordError={errorsFor("announce")._}
      requestAnnouncedAt={gig.requestAnnouncedAt}
      discordRequestPing={data.settings.discordRequestPing}
      requestError={errorsFor("announceRequest")._}
      statusError={errorsFor("status")._}
      rsvpError={errorsFor("rsvp")._}
      answerByError={errorsFor("answerBy").answerBy}
    >
      {#snippet tasks()}
        {#if data.checklist}
          <ChecklistSheet
            items={data.checklist}
            {gig}
            songCount={data.setlist.length}
            {today}
            errors={errorsFor("checklist")}
            bind:editing={editingChecklist}
            onsection={openSection}
          />
        {/if}
      {/snippet}
    </GigHeader>

    {#if upNext}
      <div class="sm:hidden">
        <NextUpCard
          entry={upNext.entry}
          minutes={upNext.minutes}
          {navigationUrl}
          contact={callable}
        />
      </div>
    {/if}

    <GigSummaryBar
      timetable={gig.timetable}
      {tripKm}
      {net}
      {perPerson}
      roundTrip={gig.tourLeg === null}
    />

    {#if editingBasics}
      <BasicsForm
        basics={gig.basics}
        venues={data.venues}
        tours={data.tours}
        errors={errorsFor("basics")}
        onclose={() => (editingBasics = false)}
        answerReminderDays={data.discordAnswerReminderDays}
      />
    {/if}

    <div class="grid items-start gap-5 lg:grid-cols-2">
      <div class="lg:col-span-2">
        <TimetableSection
          timetable={gig.timetable}
          errors={errorsFor("timetable")}
          bind:editing={editing.timetable}
        />
      </div>
      {#if shown("setlist")}
        <div class={[editing.setlist && "lg:col-span-2"]}>
          <SetlistSection
            gigId={gig.id}
            timetable={gig.timetable}
            songs={data.songs}
            setlist={data.setlist}
            sources={data.setlistSources}
            errors={errorsFor("setlist")}
            bind:editing={editing.setlist}
          />
        </div>
      {/if}
      {#if shown("lineup")}
        <LineupSection
          lineup={gig.lineup}
          errors={errorsFor("lineup")}
          bind:editing={editing.lineup}
        />
      {/if}
      {#if shown("contacts")}
        <VenueContactsSection
          venue={gig.venue}
          linked={gig.contacts}
          contacts={data.contacts}
          errors={errorsFor("contacts")}
          bind:editing={editing.contacts}
        />
      {/if}
      <TechSection
        tech={gig.tech}
        soundEngineers={data.soundEngineers}
        errors={errorsFor("tech")}
        bind:editing={editing.tech}
      />
      <div class="lg:col-span-2">
        <DealSection
          deal={gig.deal}
          capacity={gig.venue?.capacity ?? null}
          travel={cost}
          {people}
          errors={errorsFor("deal")}
          bind:editing={editing.deal}
        />
      </div>
      <TravelSection
        travel={gig.travel}
        venue={gig.venue}
        leg={gig.tourLeg}
        cars={data.cars}
        settings={data.settings}
        {cost}
        {people}
        {prices}
        errors={errorsFor("travel")}
        bind:editing={editing.travel}
      />
      {#if shown("hospitality")}
        <HospitalitySection
          hospitality={gig.hospitality}
          errors={errorsFor("hospitality")}
          bind:editing={editing.hospitality}
        />
      {/if}
      {#if shown("accommodation")}
        <AccommodationSection
          accommodation={gig.accommodation}
          errors={errorsFor("accommodation")}
          bind:editing={editing.accommodation}
        />
      {/if}
      {#if shown("files")}
        <FilesSection
          owner={{ gigId: gig.id }}
          files={data.files}
          venue={gig.venue ? { id: gig.venue.id, files: data.venueFiles } : undefined}
          bandDocuments={data.bandDocuments}
        />
      {/if}
    </div>

    <AddSectionChips sections={addable} onadd={(section: SectionId) => (editing[section] = true)} />
  </div>
{/key}
