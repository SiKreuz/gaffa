<script lang="ts">
  import { resolve } from "$app/paths";
  import { Check, ChevronRight, X } from "@lucide/svelte";

  import { tasksLabel } from "#lib/checklist/overview.js";
  import StatusChip from "#lib/components/StatusChip.svelte";
  import { formatMoney, formatNumber, todayIso } from "#lib/format.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigSummary } from "../gig.types";
  import { rsvpMarker } from "../rsvp";

  let { gig }: { gig: GigSummary } = $props();

  const cancelled = $derived(gig.status === "cancelled");
  const marker = $derived(rsvpMarker(gig, todayIso()));
  const venue = $derived(
    gig.venue ? [gig.venue.name, gig.venue.city].filter(Boolean).join(", ") : "",
  );
  const phoneLine = $derived(
    gig.tour ? [gig.tour.name, gig.venue?.city].filter(Boolean).join(" · ") : venue,
  );
  const km = $derived(gig.tripKm === null ? "–" : `${formatNumber(Math.round(gig.tripKm))} km`);
  const weekday = $derived(
    new Date(`${gig.date}T00:00:00Z`).toLocaleDateString("de-DE", {
      weekday: "short",
      timeZone: "UTC",
    }),
  );
</script>

<div
  class={[
    "group relative grid grid-cols-[3rem_1.25rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-3",
    allowed("edit")
      ? "sm:grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem_6rem]"
      : "sm:grid-cols-[4.5rem_1.25rem_minmax(0,1fr)_8rem_5rem_6rem_6rem]",
    cancelled && "text-muted",
  ]}
>
  <div class="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-2">
    <span class="text-xl font-bold tabular-nums">{gig.date.slice(8, 10)}</span>
    <span class="text-xs text-muted">{weekday.replace(".", "")}</span>
  </div>

  <span class="flex justify-center">
    {#if marker === "yes"}
      <Check class="size-4 text-success" role="img" aria-label="Zusage" />
    {:else if marker === "no"}
      <X class="size-4 text-danger" role="img" aria-label="Absage" />
    {:else if marker === "open"}
      <span
        role="img"
        aria-label="Antwort offen"
        class="size-2.5 rounded-full border-2 border-warning"
      ></span>
    {/if}
  </span>
  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: gig.id })}
      class="truncate font-semibold after:absolute after:inset-0"
    >
      {#if cancelled}<del>{gig.title}</del>{:else}{gig.title}{/if}
    </a>
    <span class="hidden truncate text-sm text-muted sm:block">{venue}</span>
    <span class="truncate text-sm text-muted sm:hidden">{phoneLine}</span>
    <span class="flex items-center gap-1 text-sm text-muted sm:hidden">
      <StatusChip status={gig.status} />
      {#if gig.getIn}
        <span>· Get-in {gig.getIn}</span>
      {:else if gig.tripKm !== null}
        <span>· {km}</span>
      {/if}
    </span>
  </div>

  <ChevronRight class="size-4 text-muted sm:hidden" aria-hidden="true" />

  <div class="hidden sm:block"><StatusChip status={gig.status} /></div>
  <div class="hidden text-sm tabular-nums sm:block">
    <span class="sr-only">Get-in</span>{gig.getIn || "–"}
  </div>
  <div class="hidden text-right text-sm text-muted tabular-nums sm:block">
    <span class="sr-only">Strecke</span>{km}
  </div>
  <div class="hidden text-right text-sm font-semibold tabular-nums sm:block">
    <span class="sr-only">Netto</span><span>{gig.net === null ? "–" : formatMoney(gig.net)}</span>
  </div>
  {#if allowed("edit")}
    <div
      class={[
        "hidden text-right text-sm tabular-nums sm:block",
        gig.tasks?.level === "overdue" && "font-semibold text-danger",
        gig.tasks?.level === "soon" && "font-semibold text-warning",
        (gig.tasks === null || gig.tasks.level === null) && "text-muted",
      ]}
    >
      <span class="sr-only">Aufgaben</span>{tasksLabel(gig.tasks)}
      {#if gig.tasks?.level === "overdue"}
        <span class="sr-only">überfällig</span>
      {:else if gig.tasks?.level === "soon"}
        <span class="sr-only">bald fällig</span>
      {/if}
    </div>
  {/if}
</div>
