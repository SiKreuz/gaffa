<script lang="ts">
  import { resolve } from "$app/paths";
  import { Eye, Pencil, Plus, Printer, Route } from "@lucide/svelte";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import DealSection from "#lib/deal/components/DealSection.svelte";
  import { formatLongDate, relativeDay, timeNow, todayIso } from "#lib/format.js";
  import BasicsForm from "#lib/gig/components/BasicsForm.svelte";
  import GigSummaryBar from "#lib/gig/components/GigSummaryBar.svelte";
  import LineupSection from "#lib/gig/components/LineupSection.svelte";
  import NextUpCard from "#lib/gig/components/NextUpCard.svelte";
  import TimetableSection from "#lib/gig/components/TimetableSection.svelte";
  import VenueContactsSection from "#lib/gig/components/VenueContactsSection.svelte";
  import { hasAccommodation, hasContacts, hasHospitality, nextUp } from "#lib/gig/daysheet.js";
  import { gigFigures, openItems } from "#lib/gig/gig.js";
  import AccommodationSection from "#lib/hospitality/components/AccommodationSection.svelte";
  import HospitalitySection from "#lib/hospitality/components/HospitalitySection.svelte";
  import { gigTypes } from "#lib/labels.js";
  import SetlistSection from "#lib/song/components/SetlistSection.svelte";
  import TechSection from "#lib/tech/components/TechSection.svelte";
  import TravelSection from "#lib/travel/components/TravelSection.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const gig = $derived(data.gig);
  const { people, prices, cost, net, perPerson, tripKm } = $derived(gigFigures(gig, data.settings));

  let editingBasics = $state(false);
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
  });

  type SectionId = keyof typeof editing;

  const optional: { id: SectionId; label: string; empty: boolean }[] = $derived([
    { id: "contacts", label: "Kontakte", empty: !hasContacts(gig) },
    { id: "setlist", label: "Setlist", empty: data.setlist.length === 0 },
    { id: "lineup", label: "Line-up", empty: gig.lineup.length === 0 },
    { id: "hospitality", label: "Essen & Getränke", empty: !hasHospitality(gig.hospitality) },
    { id: "accommodation", label: "Übernachtung", empty: !hasAccommodation(gig.accommodation) },
  ]);
  const shown = (id: SectionId) =>
    editing[id] === true || optional.find((section) => section.id === id)?.empty === false;
  const addable = $derived(
    optional.filter((section) => section.empty && editing[section.id] !== true),
  );

  const errorsFor = (section: string) => (form?.section === section ? (form.errors ?? {}) : {});
  const today = todayIso();
  const open = $derived(openItems(gig, today));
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
  const dateTile = $derived(
    new Date(`${gig.basics.date}T00:00:00Z`)
      .toLocaleDateString("de-DE", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      })
      .replaceAll(".", "")
      .split(/[\s,]+/u),
  );
</script>

<svelte:head>
  <title>{gig.basics.title} · GigOrga</title>
</svelte:head>

{#key gig.id}
  <div class="flex flex-col gap-5">
    <nav aria-label="Brotkrumen" class="text-sm text-muted">
      <ol class="flex items-center gap-2">
        <li><a href={resolve("/")} class="hover:text-text">Gigs</a></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" class="truncate font-medium text-text">{gig.basics.title}</li>
      </ol>
    </nav>

    <div class="flex flex-wrap items-start gap-4">
      <div
        class="hidden w-20 shrink-0 flex-col items-center rounded-2xl bg-accent-soft py-2 text-accent sm:flex"
        aria-hidden="true"
      >
        <span class="text-xs font-semibold uppercase">{dateTile[0]}</span>
        <span class="text-3xl leading-none font-bold">{dateTile[1]}</span>
        <span class="text-xs font-semibold uppercase">{dateTile[2]}</span>
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <StatusChip status={gig.basics.status} />
          <span>· {gigTypes[gig.basics.type]}</span>
          <span>· {formatLongDate(gig.basics.date)} · {relativeDay(gig.basics.date, today)}</span>
        </div>
        <h1 class="text-3xl font-bold tracking-tight">{gig.basics.title}</h1>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
          {#if gig.venue}
            <span>{gig.venue.name}{gig.venue.city ? `, ${gig.venue.city}` : ""}</span>
          {/if}
          {#if gig.tourLeg}
            <a
              href={resolve("/tours/[id]", { id: gig.tourLeg.tour.id })}
              class="flex items-center gap-1 text-sm text-accent hover:underline"
            >
              <Route class="size-3.5" aria-hidden="true" />{gig.tourLeg.tour.name}
            </a>
          {/if}
        </div>
      </div>
      <div class="order-first flex w-full items-center justify-end gap-2 sm:order-none sm:w-auto">
        {#if !allowed("edit")}
          <span class="chip bg-surface-2 text-muted"
            ><Eye class="size-3.5" aria-hidden="true" /> Nur lesen</span
          >
        {/if}
        <a
          href={resolve("/gigs/[id]/tagesplan", { id: gig.id })}
          class="btn h-9 bg-surface-2 px-3 hover:bg-border"
          aria-label="Tagesplan"
        >
          <Printer class="size-3.5" aria-hidden="true" />
          <span class="hidden sm:inline">Tagesplan</span>
        </a>
        {#if !editingBasics && allowed("edit")}
          <button
            type="button"
            class="btn h-9 bg-surface-2 px-3 hover:bg-border"
            aria-label="Gig bearbeiten"
            onclick={() => (editingBasics = true)}
          >
            <Pencil class="size-3.5" aria-hidden="true" />
            <span class="hidden sm:inline">Gig bearbeiten</span>
          </button>
        {/if}
      </div>
    </div>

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

    {#if open.length > 0}
      <ul aria-label="Offene Punkte" class="flex flex-wrap gap-2 text-sm">
        {#each open as item (item)}
          <li class="rounded-full bg-warning-soft px-3 py-1 font-medium text-warning">{item}</li>
        {/each}
      </ul>
    {/if}

    {#if editingBasics}
      <BasicsForm
        basics={gig.basics}
        venues={data.venues}
        tours={data.tours}
        errors={errorsFor("basics")}
        onclose={() => (editingBasics = false)}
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
        <SetlistSection
          gigId={gig.id}
          timetable={gig.timetable}
          songs={data.songs}
          setlist={data.setlist}
          errors={errorsFor("setlist")}
          bind:editing={editing.setlist}
        />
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
    </div>

    {#if addable.length > 0 && allowed("edit")}
      <div
        class="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-4"
      >
        <span class="mr-1 text-sm text-muted">Hinzufügen:</span>
        {#each addable as section (section.id)}
          <button
            type="button"
            class="btn h-8 btn-ghost px-3"
            onclick={() => (editing[section.id] = true)}
          >
            <Plus class="size-3.5" />
            {section.label}
          </button>
        {/each}
      </div>
    {/if}
  </div>
{/key}
