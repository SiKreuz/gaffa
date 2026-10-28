<script lang="ts">
  import { resolve } from "$app/paths";
  import { ArrowLeft, Lock, MapPin, Pencil, Plus, Printer, Route } from "@lucide/svelte";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import DealSection from "#lib/deal/components/DealSection.svelte";
  import { estimate } from "#lib/deal/deal.js";
  import { formatMoney, formatNumber, relativeDay, todayIso } from "#lib/format.js";
  import BasicsForm from "#lib/gig/components/BasicsForm.svelte";
  import LineupSection from "#lib/gig/components/LineupSection.svelte";
  import TimetableSection from "#lib/gig/components/TimetableSection.svelte";
  import VenueContactsSection from "#lib/gig/components/VenueContactsSection.svelte";
  import { hasAccommodation, hasContacts, hasHospitality } from "#lib/gig/daysheet.js";
  import AccommodationSection from "#lib/hospitality/components/AccommodationSection.svelte";
  import HospitalitySection from "#lib/hospitality/components/HospitalitySection.svelte";
  import { gigTypes, timetableKinds } from "#lib/labels.js";
  import SetlistSection from "#lib/song/components/SetlistSection.svelte";
  import TechSection from "#lib/tech/components/TechSection.svelte";
  import TravelSection from "#lib/travel/components/TravelSection.svelte";
  import { travelCost, tripOf } from "#lib/travel/travel.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const gig = $derived(data.gig);
  const people = $derived(gig.travel.people ?? data.settings.bandSize);
  const prices = $derived({
    benzin: gig.travel.petrolPrice ?? data.settings.petrolPrice,
    diesel: gig.travel.dieselPrice ?? data.settings.dieselPrice,
  });
  const cost = $derived(travelCost(tripOf(gig.travel, gig.tourLeg), gig.travel.cars, prices));
  const net = $derived(estimate(gig.deal, cost, people).net);

  let editingBasics = $state(false);
  const editing = $state({
    zeitplan: false,
    setlist: false,
    venue: false,
    deal: false,
    fahrt: false,
    technik: false,
    lineup: false,
    hospitality: false,
    uebernachtung: false,
  });

  type SectionId = keyof typeof editing;

  const optional: { id: SectionId; label: string; empty: boolean }[] = $derived([
    { id: "venue", label: "Kontakte", empty: !hasContacts(gig) },
    { id: "setlist", label: "Setlist", empty: data.setlist.length === 0 },
    { id: "lineup", label: "Line-up", empty: gig.lineup.length === 0 },
    { id: "hospitality", label: "Essen & Getränke", empty: !hasHospitality(gig.hospitality) },
    { id: "uebernachtung", label: "Übernachtung", empty: !hasAccommodation(gig.accommodation) },
  ]);
  const shown = (id: SectionId) =>
    editing[id] === true || optional.find((section) => section.id === id)?.empty === false;
  const addable = $derived(
    optional.filter((section) => section.empty && editing[section.id] !== true),
  );

  function errorsFor(section: string): Record<string, string> {
    if (form && "section" in form && form.section === section && "errors" in form) {
      return form.errors ?? {};
    }
    return {};
  }

  const routeError = $derived(form && "routeError" in form ? form.routeError : undefined);
  const keyTimes = $derived(
    gig.timetable.filter((entry) => entry.start && ["getin", "show"].includes(entry.kind)),
  );
  const open = $derived(
    [
      gig.tech.backline.some((item) => item.provider === "unklar") && "Backline klären",
      !gig.tech.riderSent && "Tech Rider schicken",
      !gig.venue && "Venue fehlt",
      gig.basics.date < todayIso() &&
        gig.deal.invoiceStatus === "offen" &&
        gig.deal.dealType !== "unbezahlt" &&
        "Rechnung stellen",
    ].filter((item) => typeof item === "string"),
  );
</script>

<svelte:head>
  <title>{gig.basics.title} · GigOrga</title>
</svelte:head>

{#key gig.id}
  <div class="mx-auto flex max-w-4xl flex-col gap-5">
    <div>
      <a
        href={resolve("/")}
        class="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-text"
      >
        <ArrowLeft class="size-4" /> Alle Gigs
      </a>
      <div class="flex flex-wrap items-start gap-3">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{gig.basics.title}</h1>
            <StatusChip status={gig.basics.status} />
          </div>
          <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>
              {new Date(`${gig.basics.date}T00:00:00Z`).toLocaleDateString("de-DE", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
              · {relativeDay(gig.basics.date, todayIso())}
            </span>
            {#if gig.venue}
              <span class="flex items-center gap-1">
                <MapPin class="size-3.5" />{gig.venue.name}{gig.venue.city
                  ? `, ${gig.venue.city}`
                  : ""}
              </span>
            {/if}
            <span>{gigTypes[gig.basics.type]}</span>
            {#if gig.tourLeg}
              <a
                href={resolve("/tours/[id]", { id: gig.tourLeg.tour.id })}
                class="flex items-center gap-1 text-accent hover:underline"
              >
                <Route class="size-3.5" />{gig.tourLeg.tour.name}
              </a>
            {/if}
          </div>
        </div>
        <a href={resolve("/gigs/[id]/tagesplan", { id: gig.id })} class="btn h-9 btn-ghost px-3">
          <Printer class="size-3.5" /> Tagesplan
        </a>
        {#if !editingBasics && allowed("edit")}
          <button
            type="button"
            class="btn h-9 btn-ghost px-3"
            onclick={() => (editingBasics = true)}
          >
            <Pencil class="size-3.5" /> Bearbeiten
          </button>
        {/if}
      </div>
      <div class="mt-4 flex flex-wrap gap-2 text-sm">
        {#each keyTimes as entry (entry.id)}
          <span
            class={[
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5",
              entry.fixed ? "bg-accent text-accent-contrast" : "bg-surface-2",
            ]}
          >
            {timetableKinds[entry.kind]} <strong class="tabular-nums">{entry.start}</strong>
            {#if entry.fixed}<Lock class="size-3" />{/if}
          </span>
        {/each}
        {#if net !== null}
          <span class="rounded-lg bg-surface-2 px-3 py-1.5"
            >Netto <strong>{formatMoney(net)}</strong></span
          >
        {/if}
        {#if gig.travel.distanceKm !== null}
          <span class="rounded-lg bg-surface-2 px-3 py-1.5"
            >{formatNumber(gig.travel.distanceKm)} km</span
          >
        {/if}
        {#each open as item (item)}
          <span class="rounded-lg bg-warning-soft px-3 py-1.5 text-warning">{item}</span>
        {/each}
      </div>
    </div>

    {#if editingBasics}
      <BasicsForm
        basics={gig.basics}
        venues={data.venues}
        tours={data.tours}
        errors={errorsFor("basics")}
        onclose={() => (editingBasics = false)}
      />
    {/if}

    <TimetableSection
      timetable={gig.timetable}
      errors={errorsFor("timetable")}
      bind:editing={editing.zeitplan}
    />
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
    {#if shown("venue")}
      <VenueContactsSection
        venue={gig.venue}
        linked={gig.contacts}
        contacts={data.contacts}
        errors={errorsFor("contacts")}
        bind:editing={editing.venue}
      />
    {/if}
    <DealSection
      deal={gig.deal}
      capacity={gig.venue?.capacity ?? null}
      travel={cost}
      {people}
      errors={errorsFor("deal")}
      bind:editing={editing.deal}
    />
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
      {routeError}
      bind:editing={editing.fahrt}
    />
    <TechSection
      tech={gig.tech}
      soundEngineers={data.soundEngineers}
      errors={errorsFor("tech")}
      bind:editing={editing.technik}
    />
    {#if shown("lineup")}
      <LineupSection
        lineup={gig.lineup}
        errors={errorsFor("lineup")}
        bind:editing={editing.lineup}
      />
    {/if}
    {#if shown("hospitality")}
      <HospitalitySection
        hospitality={gig.hospitality}
        errors={errorsFor("hospitality")}
        bind:editing={editing.hospitality}
      />
    {/if}
    {#if shown("uebernachtung")}
      <AccommodationSection
        accommodation={gig.accommodation}
        errors={errorsFor("accommodation")}
        bind:editing={editing.uebernachtung}
      />
    {/if}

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
