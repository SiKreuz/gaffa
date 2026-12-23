<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { ChevronLeft, ChevronRight, Drum } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";
  import { SvelteSet } from "svelte/reactivity";

  import StatusDot from "#lib/components/StatusDot.svelte";
  import { weekdays } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { RehearsalId } from "#lib/ids.js";
  import { rehearsalsByDay, rehearsalTimes } from "#lib/rehearsal/rehearsal.js";
  import type { Rehearsal } from "#lib/rehearsal/rehearsal.types.js";

  import type { CalendarGig } from "../calendar";
  import {
    calendarSearch,
    dayTime,
    gigLabel,
    gigsByDate,
    initialDay,
    monthGrid,
    shiftMonth,
  } from "../calendar";
  import { displayStatus } from "../status";

  let {
    gigs,
    rehearsals = [],
    month,
    today,
  }: {
    gigs: CalendarGig[];
    rehearsals?: Rehearsal[];
    month: string;
    today: string;
  } = $props();

  const content = useIntlayer("GigCalendar");
  const format = useFormat();

  const weeks = $derived(monthGrid(month));
  const byDate = $derived(gigsByDate(gigs));
  const rehearsalsByDate = $derived(rehearsalsByDay(rehearsals));
  let selected = $derived(initialDay(month, today, [...byDate.keys(), ...rehearsalsByDate.keys()]));
  const selectedGigs = $derived(byDate.get(selected) ?? []);
  const selectedRehearsals = $derived(rehearsalsByDate.get(selected) ?? []);

  function monthQuery(target: string | null) {
    return `${resolve("/calendar")}${calendarSearch(target)}`;
  }

  function dayName(date: string) {
    const gigCount = byDate.get(date)?.length ?? 0;
    const rehearsalCount = rehearsalsByDate.get(date)?.length ?? 0;
    return [
      format.longDate(date),
      gigCount > 0 && $content.gigCount({ count: gigCount }),
      rehearsalCount > 0 && $content.rehearsalCount({ count: rehearsalCount }),
    ]
      .filter(Boolean)
      .join(", ");
  }

  const rehearsalHref = (id: RehearsalId) => `${resolve("/rehearsals")}#rehearsal-${id}`;

  const fitsInADay = 3;
  const expanded = new SvelteSet<string>();

  function toggle(date: string) {
    if (expanded.has(date)) {
      expanded.delete(date);
    } else {
      expanded.add(date);
    }
  }
</script>

{#snippet gigName(gig: CalendarGig)}
  {#if gig.status === "cancelled"}<del>{gigLabel(gig)}</del>{:else}{gigLabel(
      gig,
    )}{/if}{#if gig.status === "requested"}<span class="sr-only"> ({$content.requested})</span>{/if}
{/snippet}

{#snippet rehearsalChip(rehearsal: Rehearsal, date: string)}
  <a
    href={rehearsalHref(rehearsal.id)}
    class={[
      "flex min-w-0 items-center gap-1.5 rounded border border-dashed px-1.5 py-1 text-xs hover:bg-surface-2",
      rehearsal.cancelled ? "border-border text-muted" : "border-accent text-accent",
    ]}
  >
    <Drum class="size-3 shrink-0" />
    {#if date === rehearsal.date}
      <span class="shrink-0 tabular-nums">{rehearsal.start}</span>
    {/if}
    <span class="truncate font-medium">
      {#if rehearsal.cancelled}<del>{$content.rehearsal}</del><span class="sr-only">
          ({$content.cancelled})
        </span>{:else}{$content.rehearsal}{/if}
    </span>
  </a>
{/snippet}

<Card as="section" aria-labelledby="calendar-month" padding="sm" class="flex flex-col gap-3">
  <div class="flex items-center gap-1">
    <h2 id="calendar-month" class="mr-auto text-lg font-semibold">{format.month(`${month}-01`)}</h2>
    <Button href={monthQuery(null)} size="md" data-sveltekit-noscroll data-sveltekit-keepfocus>
      {$content.today}
    </Button>
    <IconButton
      href={monthQuery(shiftMonth(month, -1))}
      label={$content.previousMonth}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
    >
      <ChevronLeft />
    </IconButton>
    <IconButton
      href={monthQuery(shiftMonth(month, 1))}
      label={$content.nextMonth}
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
    >
      <ChevronRight />
    </IconButton>
  </div>

  <table class="hidden w-full table-fixed border-collapse sm:table">
    <thead>
      <tr>
        {#each weekdays as weekday (weekday)}
          <th scope="col" class="pb-2 text-left text-xs font-semibold text-muted uppercase">
            {$content.weekdays[weekday]}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each weeks as week (week[0]?.date)}
        <tr>
          {#each week as day (day.date)}
            {const dayGigs = $derived(byDate.get(day.date) ?? [])}
            {const dayRehearsals = $derived(rehearsalsByDate.get(day.date) ?? [])}
            {const total = $derived(dayGigs.length + dayRehearsals.length)}
            {const open = $derived(expanded.has(day.date))}
            {const shown = $derived(open || total <= fitsInADay ? total : fitsInADay - 1)}
            <td
              aria-current={day.date === today ? "date" : undefined}
              class={[
                "h-28 border border-border p-1.5 align-top",
                !day.inMonth && "bg-surface-2/50",
              ]}
            >
              <div class="flex flex-col gap-1">
                <span
                  class={[
                    "flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                    day.date === today
                      ? "bg-accent font-bold text-accent-contrast"
                      : day.inMonth
                        ? "text-text"
                        : "text-muted",
                  ]}
                >
                  {Number(day.date.slice(8, 10))}
                </span>
                {#each dayGigs.slice(0, shown) as gig (gig.id)}
                  {const time = $derived(dayTime(gig))}
                  <a
                    href={resolve("/gigs/[id]", { id: gig.id })}
                    title={[gigLabel(gig), gig.venue?.city].filter(Boolean).join(" · ")}
                    class={[
                      "flex min-w-0 flex-col rounded px-1.5 py-1 text-xs hover:bg-surface-2",
                      gig.tour && "bg-accent-soft",
                      (gig.status === "cancelled" || gig.status === "requested") && "text-muted",
                    ]}
                  >
                    <span class="flex min-w-0 items-center gap-1.5">
                      <StatusDot status={displayStatus(gig, today)} />
                      {#if time}<span class="shrink-0 text-muted tabular-nums">
                          {time.time}
                        </span>{/if}
                      <span class="truncate font-medium">
                        {@render gigName(gig)}
                      </span>
                    </span>
                    {#if gig.venue?.city}
                      <span class="truncate pl-3.5 text-muted">{gig.venue.city}</span>
                    {/if}
                  </a>
                {/each}
                {#each dayRehearsals.slice(0, Math.max(0, shown - dayGigs.length)) as rehearsal (rehearsal.id)}
                  {@render rehearsalChip(rehearsal, day.date)}
                {/each}
                {#if total > fitsInADay}
                  <button
                    type="button"
                    aria-expanded={open}
                    onclick={() => toggle(day.date)}
                    class="rounded px-1.5 py-0.5 text-left text-xs font-medium text-muted hover:bg-surface-2 hover:text-text"
                  >
                    {open ? $content.less : $content.more({ count: total - shown })}
                  </button>
                {/if}
              </div>
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>

  <div class="grid grid-cols-7 gap-y-1 sm:hidden">
    {#each weekdays as weekday (weekday)}
      <span class="pb-1 text-center text-xs font-semibold text-muted" aria-hidden="true">
        {$content.weekdays[weekday]}
      </span>
    {/each}
    {#each weeks.flat() as day (day.date)}
      {const dayGigs = $derived(byDate.get(day.date) ?? [])}
      <button
        type="button"
        aria-pressed={selected === day.date}
        aria-label={dayName(day.date)}
        onclick={() => (selected = day.date)}
        class={[
          "flex h-12 flex-col items-center justify-start gap-1 rounded-lg pt-1.5",
          selected === day.date && "bg-surface-2 ring-1 ring-border",
        ]}
      >
        <span
          class={[
            "flex size-6 items-center justify-center rounded-full text-sm tabular-nums",
            day.date === today
              ? "bg-accent font-bold text-accent-contrast"
              : day.inMonth
                ? "text-text"
                : "text-muted",
          ]}
        >
          {Number(day.date.slice(8, 10))}
        </span>
        <span class="flex gap-0.5">
          {#each dayGigs.slice(0, 3) as gig (gig.id)}
            <StatusDot status={displayStatus(gig, today)} />
          {/each}
          {#if rehearsalsByDate.has(day.date)}
            <span class="size-2 rounded-full border border-dashed border-accent"></span>
          {/if}
        </span>
      </button>
    {/each}
  </div>

  <section
    aria-label={format.longDate(selected)}
    class="flex flex-col gap-1 border-t border-border pt-3 sm:hidden"
  >
    <h3 class="text-sm font-semibold">{format.longDate(selected)}</h3>
    {#each selectedGigs as gig (gig.id)}
      {const time = $derived(dayTime(gig))}
      <a
        href={resolve("/gigs/[id]", { id: gig.id })}
        class={[
          "flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface-2",
          gig.tour && "bg-accent-soft",
          gig.status === "requested" && "text-muted",
        ]}
      >
        <StatusDot status={displayStatus(gig, today)} />
        <span class="flex min-w-0 flex-col">
          <span class="truncate font-medium">
            {@render gigName(gig)}
          </span>
          <span class="truncate text-sm text-muted">
            {[
              gig.tour?.name,
              gig.venue?.city,
              time && `${$content.timetableKind[time.kind]} ${time.time}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
      </a>
    {/each}
    {#each selectedRehearsals as rehearsal (rehearsal.id)}
      <a
        href={rehearsalHref(rehearsal.id)}
        class={[
          "flex items-center gap-3 rounded-lg border border-dashed px-2 py-2.5 hover:bg-surface-2",
          rehearsal.cancelled ? "border-border text-muted" : "border-accent text-accent",
        ]}
      >
        <Drum class="size-4 shrink-0" />
        <span class="flex min-w-0 flex-col">
          <span class="truncate font-medium">
            {#if rehearsal.cancelled}<del>{$content.rehearsal}</del><span class="sr-only">
                ({$content.cancelled})
              </span>{:else}{$content.rehearsal}{/if}
          </span>
          <span class="truncate text-sm text-muted">
            {[rehearsalTimes(rehearsal, format.shortDay), rehearsal.place]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
      </a>
    {/each}
    {#if selectedGigs.length === 0 && selectedRehearsals.length === 0}
      <p class="px-2 py-2 text-sm text-muted">{$content.noGigs}</p>
    {/if}
  </section>
</Card>
