<script lang="ts">
  import { resolve } from "$app/paths";
  import Card from "@gaffa/ui/Card.svelte";
  import { TriangleAlert } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { BookingOption } from "../booking.types";
  import { optionPlace, sameDateOptions, timeUntil } from "../options";
  import type { BookingGroup } from "../options";
  import BookingRow from "./BookingRow.svelte";

  let {
    groups,
    passed,
    options,
    today,
  }: {
    groups: BookingGroup[];
    passed: BookingOption[];
    options: BookingOption[];
    today: string;
  } = $props();

  const content = useIntlayer("BookingList");
  const format = useFormat();

  function distance(date: string) {
    const { unit, count } = timeUntil(date, today);
    if (unit === "week") {
      return $content.inWeeks({ count }).value;
    }
    return count === 0 ? $content.today.value : $content.inDays({ count }).value;
  }
</script>

{#if groups.length === 0 && passed.length === 0}
  <p class="px-3 text-sm text-muted">{$content.empty}</p>
{/if}

{#each groups as group, index (group.key)}
  {@const count = $content.options({ count: group.options.length }).value}
  <section class="flex flex-col gap-2" aria-labelledby="booking-group-{index}">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3 px-1">
      <h2 id="booking-group-{index}" class="font-semibold">
        {#if group.date && group.until}
          {format.dayRange(group.date, group.until)}
          <span class="sm:hidden"> · {count}</span>
        {:else if group.date}
          <span class="hidden sm:inline">{format.longDate(group.date)}</span>
          <span class="sm:hidden">{format.shortDay(group.date)} · {count}</span>
        {:else}
          {optionPlace({ venue: group.venue, title: group.title })}
        {/if}
      </h2>
      <span class={["text-sm text-muted", group.date && "hidden sm:inline"]}>
        {group.date ? `${count} · ${distance(group.date)}` : count}
      </span>
    </div>
    {#if group.confirmed}
      {@const href = resolve("/gigs/[id]", { id: group.confirmed.id })}
      <p class="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
        <TriangleAlert class="size-4 shrink-0" aria-hidden="true" />
        <span class="hidden sm:inline">{$content.confirmed}</span>
        <span class="sm:hidden">{$content.confirmedShort}</span>
        <a {href} class="font-semibold underline">{group.confirmed.title}</a>
      </p>
    {/if}
    <Card as="ul" divided padding="none">
      {#each group.options as option (option.id)}
        <li>
          <BookingRow
            {option}
            {today}
            others={sameDateOptions(options, {
              ...option,
              festivalId: option.festival?.id ?? null,
            })}
          />
        </li>
      {/each}
    </Card>
  </section>
{/each}

{#if passed.length > 0}
  <section class="flex flex-col gap-2" aria-labelledby="booking-passed">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3 px-1">
      <h2 id="booking-passed" class="font-semibold">{$content.passed}</h2>
      <span class="text-sm text-muted">{$content.options({ count: passed.length })}</span>
    </div>
    <Card as="ul" divided padding="none">
      {#each passed as option (option.id)}
        <li><BookingRow {option} {today} /></li>
      {/each}
    </Card>
  </section>
{/if}
