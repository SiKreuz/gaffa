<script lang="ts">
  import { availabilityOf, counterpart, showsRequest } from "#lib/booking/booking.js";
  import RequestBlock from "#lib/booking/components/RequestBlock.svelte";
  import SameDateOptions from "#lib/booking/components/SameDateOptions.svelte";
  import ChecklistSheet from "#lib/checklist/components/ChecklistSheet.svelte";
  import { festivalLabel } from "#lib/festival/festival.js";
  import { expectedFor } from "#lib/finance/finance.js";
  import { timeNow, todayIso } from "#lib/format.js";
  import BasicsForm from "#lib/gig/components/BasicsForm.svelte";
  import GigHeader from "#lib/gig/components/GigHeader.svelte";
  import GigNote from "#lib/gig/components/GigNote.svelte";
  import GigOverview from "#lib/gig/components/GigOverview.svelte";
  import GigPager from "#lib/gig/components/GigPager.svelte";
  import GigSummaryBar from "#lib/gig/components/GigSummaryBar.svelte";
  import NextUpCard from "#lib/gig/components/NextUpCard.svelte";
  import { nextUp } from "#lib/gig/daysheet.js";
  import { gigFigures } from "#lib/gig/gig.js";
  import { filledSections } from "#lib/gig/sections.js";
  import { songCount } from "#lib/song/song.js";
  import { soundEngineerOpen } from "#lib/tech/tech.js";
  import { postalAddress } from "#lib/venue/venue.js";

  import type { ActionData, PageData } from "./$types";
  import GigSections from "./GigSections.svelte";

  let { data, form }: { data: Extract<PageData, { view: "band" }>; form: ActionData } = $props();

  const gig = $derived(data.gig);
  const figures = $derived(gigFigures(gig, data.settings));
  const expected = $derived(expectedFor(gig, data.settings));
  const songs = $derived(songCount(data.setlist));
  const counts = $derived({
    songs,
    files: data.files.length + data.venueFiles.length + data.bandDocuments.length,
    entries: data.ledger.length,
  });
  const filled = $derived(filledSections(gig, counts));

  let editingBasics = $state(false);
  let editingChecklist = $state(false);
  let editing = $state({
    timetable: false,
    setlist: false,
    contacts: false,
    deal: false,
    travel: false,
    settlement: false,
    tech: false,
    lineup: false,
    hospitality: false,
    accommodation: false,
    files: false,
  });

  const openSection = (section: keyof typeof editing) => (editing[section] = true);

  const errorsFor = (section: string) => (form?.section === section ? (form.errors ?? {}) : {});
  const today = todayIso();
  const upNext = $derived(gig.basics.date === today ? nextUp(gig.timetable, timeNow()) : undefined);
  const navigationUrl = $derived(
    gig.venue?.address
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          postalAddress(gig.venue),
        )}`
      : null,
  );
  const asked = $derived(
    counterpart({
      to: gig.request?.to ?? "venue",
      act: gig.headliner,
      festival: gig.festival && { name: festivalLabel(gig.festival) },
      venue: gig.venue,
      title: gig.basics.title,
    }),
  );
  const callable = $derived(
    gig.contacts.find((link) => link.contact.phone !== "")?.contact ?? null,
  );
</script>

{#key gig.id}
  <div
    class="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_17.5rem] xl:items-start xl:gap-x-8"
  >
    <div class="contents xl:col-start-1 xl:row-start-1 xl:flex xl:min-w-0 xl:flex-col xl:gap-5">
      <div class="max-xl:order-1">
        <GigHeader
          withDecision={false}
          id={gig.id}
          basics={gig.basics}
          settled={gig.settled}
          closure={gig.closure}
          outcome={gig.request?.outcome ?? null}
          otherOptions={data.sameDateOptions}
          venue={gig.venue}
          headliner={gig.headliner}
          festival={gig.festival && { id: gig.festival.id, name: festivalLabel(gig.festival) }}
          asked={asked.kind}
          tourLeg={gig.tourLeg}
          {today}
          members={data.members}
          rsvps={gig.rsvps}
          userId={data.user?.id}
          editing={editingBasics}
          onedit={() => (editingBasics = true)}
          announcedAt={gig.announcedAt}
          discordReminder={data.discordReminder}
          answerReminder={data.answerReminder}
          discordError={errorsFor("announce")._}
          requestAnnouncedAt={gig.requestAnnouncedAt}
          discordRequestPing={data.settings.discordRequestPing}
          requestError={errorsFor("announceRequest")._}
          statusError={errorsFor("status")._}
          rsvpError={errorsFor("rsvp")._}
          answerByError={errorsFor("answerBy").answerBy}
        >
          {#snippet pager()}
            <GigPager previous={data.neighbours.previous} next={data.neighbours.next} />
          {/snippet}
          {#snippet tasks()}
            {#if data.checklist}
              <ChecklistSheet
                items={data.checklist}
                {gig}
                songCount={songs}
                {today}
                errors={errorsFor("checklist")}
                bind:editing={editingChecklist}
                onsection={openSection}
              />
            {/if}
          {/snippet}
        </GigHeader>
      </div>
      <div class="contents *:max-xl:order-3">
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
        <div class="xl:hidden">
          <GigSummaryBar
            timetable={gig.timetable}
            tripKm={figures.tripKm}
            net={figures.net}
            perPerson={figures.perPerson}
            roundTrip={gig.tourLeg === null}
          />
        </div>
        {#if editingBasics}
          <BasicsForm
            basics={gig.basics}
            venues={data.venues}
            acts={data.acts}
            festivals={data.festivals}
            tours={data.tours}
            errors={errorsFor("basics")}
            onclose={() => (editingBasics = false)}
            answerReminderDays={data.discordAnswerReminder?.days ?? null}
          />
        {:else}
          <GigNote notes={gig.basics.notes} />
        {/if}

        {#if gig.request && showsRequest({ status: gig.basics.status, request: gig.request })}
          <RequestBlock
            request={gig.request}
            status={gig.basics.status}
            date={gig.basics.date}
            openUntil={gig.basics.openUntil}
            contacts={gig.contacts}
            {today}
            errors={errorsFor("request")}
            place={{ ...asked, city: gig.venue?.city ?? "" }}
            availability={availabilityOf(data.members, gig.rsvps)}
            options={data.sameDateOptions}
            engineerOpen={soundEngineerOpen(gig.tech)}
            houseEngineer={gig.tech.houseEngineer}
          />
        {/if}

        {#if data.sameDateOptions.length > 0}
          <SameDateOptions
            date={gig.basics.date}
            openUntil={gig.basics.openUntil}
            options={data.sameDateOptions}
          />
        {/if}
      </div>
      <div class="max-xl:order-5">
        <GigSections
          {data}
          {figures}
          {expected}
          {counts}
          {errorsFor}
          bookedCleared={form !== null && "bookedCleared" in form}
          bind:editing
        />
      </div>
    </div>
    <GigOverview
      {filled}
      decision={{
        status: gig.basics.status,
        closure: gig.closure,
        outcome: gig.request?.outcome ?? null,
        asked: asked.kind,
        otherOptions: data.sameDateOptions,
        engineerOpen: soundEngineerOpen(gig.tech),
        members: data.members,
        rsvps: gig.rsvps,
        userId: data.user?.id,
        date: gig.basics.date,
        today,
        rsvpError: errorsFor("rsvp")._,
        answerByError: errorsFor("answerBy").answerBy,
        answerBy: gig.basics.answerBy,
        answerReminder: data.answerReminder,
      }}
      summary={{
        timetable: gig.timetable,
        tripKm: figures.tripKm,
        net: figures.net,
        perPerson: figures.perPerson,
        roundTrip: gig.tourLeg === null,
      }}
    />
  </div>
{/key}
