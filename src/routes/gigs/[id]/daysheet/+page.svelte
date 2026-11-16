<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gigorga/ui/Button.svelte";
  import Fact from "@gigorga/ui/Fact.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import PageTitle from "@gigorga/ui/PageTitle.svelte";
  import { ArrowLeft, AudioLines, Lock, Mail, MapPin, Phone, Printer } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { roleLabel } from "#lib/contact/contact.js";
  import {
    hasAccommodation,
    hasContacts,
    hasHospitality,
    playtime,
    timesOf,
  } from "#lib/gig/daysheet.js";
  import { useFormat, useLocale } from "#lib/i18n/context.js";

  let { data } = $props();
  const locale = useLocale();

  const content = useIntlayer("DaysheetPage");
  const format = useFormat();

  const gig = $derived(data.gig);
  const venue = $derived(gig.venue);
  const hospitality = $derived(gig.hospitality);
  const accommodation = $derived(gig.accommodation);
  const times = $derived(timesOf(gig.timetable));
  const venueAddress = $derived(
    venue ? [venue.address, venue.city].filter(Boolean).join(", ") : "",
  );
  const mapsUrl = (query: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const startOf = (kind: string) => times.find((entry) => entry.kind === kind)?.start;
  const highlights = $derived(
    [
      { id: "getin", label: $content.timetableKind.getin, value: startOf("getin") },
      { id: "show", label: $content.timetableKind.show, value: startOf("show") },
      {
        id: "playtime",
        label: $content.playtime,
        value: playtime(gig) === null ? undefined : format.duration(playtime(gig)),
      },
    ].filter((item) => item.value),
  );
  const accommodationExtras = $derived(
    [
      accommodation.breakfast ? $content.withBreakfast : "",
      accommodation.accommodationPaid ? $content.paidByPromoter : "",
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

<svelte:head>
  <title>{$content.title({ band: data.branding.bandName, title: gig.basics.title })}</title>
</svelte:head>

{#snippet heading(title: string)}
  <h2
    class="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest text-accent uppercase after:flex-1 after:border-t after:border-border"
  >
    {title}
  </h2>
{/snippet}

<div
  class="mx-auto flex max-w-2xl flex-col gap-6 print:max-w-none print:gap-5 print:box-decoration-clone print:px-[16mm] print:py-[14mm]"
>
  <div class="flex items-center justify-between gap-3 print:hidden">
    <Link
      href={resolve("/gigs/[id]", { id: gig.id })}
      variant="quiet"
      muted
      class="inline-flex items-center gap-1 text-sm"
    >
      <ArrowLeft class="size-4" />
      {$content.backToGig}
    </Link>
    <Button size="md" onclick={() => window.print()}>
      <Printer />
      {$content.print}
    </Button>
  </div>

  <header
    class="flex flex-col gap-4 border-b-2 border-accent pb-4 sm:flex-row sm:items-end sm:justify-between print:flex-row print:items-end print:justify-between"
  >
    <div class="min-w-0">
      <div
        class="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-accent uppercase"
      >
        <AudioLines class="size-3.5" />
        {data.branding.bandName}
        <span class="font-medium text-muted">· {$content.daysheet}</span>
      </div>
      <PageTitle class="mt-1.5">{gig.basics.title}</PageTitle>
      <p class="mt-0.5 text-sm text-muted">
        {format.longDate(gig.basics.date)}
        {#if venue}· {venue.name}{venue.city ? `, ${venue.city}` : ""}{/if}
      </p>
    </div>
    {#if highlights.length > 0}
      <dl class="flex shrink-0 gap-6">
        {#each highlights as item (item.id)}
          <div>
            <dt class="text-[0.65rem] font-semibold tracking-widest text-muted uppercase">
              {item.label}
            </dt>
            <dd class="text-lg leading-tight font-bold tabular-nums">{item.value}</dd>
          </div>
        {/each}
      </dl>
    {/if}
  </header>

  {#if times.length > 0 || hasContacts(gig)}
    <div class="grid gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-8">
      {#if times.length > 0}
        <section class="break-inside-avoid">
          {@render heading($content.timetable)}
          <ol class="flex flex-col gap-1">
            {#each times as entry (entry.id)}
              <li class={["flex items-baseline gap-3 text-sm", entry.fixed && "font-semibold"]}>
                <span class="w-24 shrink-0 tabular-nums">
                  {entry.start}{entry.end ? `–${entry.end}` : ""}
                </span>
                <span class="flex items-center gap-1.5">
                  {$content.timetableKind[entry.kind]}
                  {#if entry.fixed}<Lock class="size-3" />{/if}
                </span>
                {#if entry.label}<span class="font-normal text-muted">{entry.label}</span>{/if}
              </li>
            {/each}
          </ol>
        </section>
      {/if}

      {#if hasContacts(gig)}
        <section class="break-inside-avoid">
          {@render heading($content.contacts)}
          <div class="flex flex-col gap-3 text-sm">
            {#if venue}
              <div>
                <div class="font-medium">{venue.name}</div>
                {#if venueAddress}
                  <Link
                    external
                    href={mapsUrl([venue.name, venueAddress].join(", "))}
                    variant="quiet"
                    muted
                    class="flex items-center gap-1"
                  >
                    <MapPin class="size-3.5" />{venueAddress}
                  </Link>
                {/if}
                {#if venue.loadIn}
                  <p class="mt-1 whitespace-pre-line">
                    <span class="text-muted">{$content.loadIn}:</span>
                    {venue.loadIn}
                  </p>
                {/if}
              </div>
            {/if}
            {#each gig.contacts as link (link.contact.id)}
              <div>
                <span class="font-medium">{link.contact.name}</span>
                {#if link.roles.length > 0}<span class="text-muted">
                    · {link.roles.map((role) => roleLabel(role, locale.current)).join(", ")}</span
                  >{/if}
                <div class="flex flex-wrap gap-x-4 text-muted">
                  {#if link.contact.phone}
                    <Link
                      href="tel:{link.contact.phone}"
                      variant="quiet"
                      class="flex items-center gap-1"
                      ><Phone class="size-3.5" />{link.contact.phone}</Link
                    >
                  {/if}
                  {#if link.contact.email}
                    <Link
                      href="mailto:{link.contact.email}"
                      variant="quiet"
                      class="flex items-center gap-1"
                      ><Mail class="size-3.5" />{link.contact.email}</Link
                    >
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </section>
      {/if}
    </div>
  {/if}

  {#if hasHospitality(hospitality) || hasAccommodation(accommodation)}
    <div class="grid gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-8">
      {#if hasHospitality(hospitality)}
        <section class="break-inside-avoid">
          {@render heading($content.hospitality)}
          <dl class="flex flex-col gap-2">
            <Fact label={$content.food}
              >{hospitality.catering ? $content.catering : $content.noCatering}</Fact
            >
            {#if hospitality.buyout !== null}<Fact label={$content.buyout}
                >{format.money(hospitality.buyout)}</Fact
              >{/if}
            {#if hospitality.drinks}<Fact label={$content.drinks}>{hospitality.drinks}</Fact>{/if}
            {#if hospitality.hospitalityNotes}<Fact label={$content.notes}
                >{hospitality.hospitalityNotes}</Fact
              >{/if}
          </dl>
        </section>
      {/if}
      {#if hasAccommodation(accommodation)}
        <section class="break-inside-avoid">
          {@render heading($content.accommodation)}
          <dl class="flex flex-col gap-2">
            <Fact label={$content.type}
              >{accommodation.accommodationType === null
                ? $content.accommodation
                : $content.accommodationType[
                    accommodation.accommodationType
                  ]}{accommodation.accommodationName
                ? ` · ${accommodation.accommodationName}`
                : ""}</Fact
            >
            {#if accommodation.accommodationAddress}
              <Fact label={$content.address}>
                <Link
                  external
                  href={mapsUrl(accommodation.accommodationAddress)}
                  variant="quiet"
                  class="inline-flex items-center gap-1"
                >
                  <MapPin class="size-3.5" />{accommodation.accommodationAddress}
                </Link>
              </Fact>
            {/if}
            {#if accommodation.checkIn}<Fact label={$content.checkIn}>{accommodation.checkIn}</Fact
              >{/if}
            {#if accommodation.beds !== null}<Fact label={$content.beds}>{accommodation.beds}</Fact
              >{/if}
            {#if accommodationExtras}<Fact label={$content.extras}>{accommodationExtras}</Fact>{/if}
            {#if accommodation.accommodationNotes}<Fact label={$content.notes}
                >{accommodation.accommodationNotes}</Fact
              >{/if}
          </dl>
        </section>
      {/if}
    </div>
  {/if}
</div>
