<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import BookingFilter from "#lib/booking/components/BookingFilter.svelte";
  import BookingList from "#lib/booking/components/BookingList.svelte";
  import BookingRow from "#lib/booking/components/BookingRow.svelte";
  import {
    bookingOptions,
    bookingSearch,
    closedRequests,
    filterCounts,
    passedRequests,
  } from "#lib/booking/options.js";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();

  const content = useIntlayer("BookingPage");

  const groups = $derived(bookingOptions(data.options, data.today, data.query));
  const passed = $derived(passedRequests(data.options, data.today, data.query.filter));
  const counts = $derived(filterCounts(data.options, data.today));
  const closed = $derived(closedRequests(data.options));
  const newRequest = `${resolve("/gigs/new")}?stage=requested`;
  const href = (patch: Partial<typeof data.query>) =>
    `${resolve("/booking")}${bookingSearch({ ...data.query, ...patch })}`;
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <div class="flex flex-col gap-0.5">
      <PageTitle>{$content.title}</PageTitle>
      <p class="hidden text-sm text-muted sm:block">{$content.subtitle}</p>
    </div>
    {#if allowed("edit")}
      <Button href={newRequest} variant="primary" size="md" class="hidden sm:inline-flex">
        <Plus />
        {$content.newRequest}
      </Button>
      <IconButton href={newRequest} label={$content.newRequest} class="sm:hidden">
        <Plus />
      </IconButton>
    {/if}
  </div>

  <div class="flex flex-wrap items-center justify-between gap-3">
    <BookingFilter query={data.query} {counts} />
    <SegmentedControl label={$content.grouping} as="nav" size="sm" class="hidden sm:inline-flex">
      <SegmentedItem
        href={href({ grouping: "date" })}
        active={data.query.grouping === "date"}
        data-sveltekit-reset="false"
      >
        {$content.byDate}
      </SegmentedItem>
      <SegmentedItem
        href={href({ grouping: "venue" })}
        active={data.query.grouping === "venue"}
        data-sveltekit-reset="false"
      >
        {$content.byVenue}
      </SegmentedItem>
    </SegmentedControl>
  </div>

  {#if form?.errors?._}
    <Message tone="danger">{form.errors._}</Message>
  {/if}

  <BookingList {groups} {passed} options={data.options} members={data.members} today={data.today} />

  {#if closed.options.length > 0}
    <section aria-labelledby={data.query.closed ? "closed" : undefined} class="flex flex-col gap-2">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 px-1">
        {#if data.query.closed}
          <h2 id="closed" class="font-semibold">{$content.closed}</h2>
        {/if}
        <Link href={href({ closed: !data.query.closed })} data-sveltekit-reset="false">
          {#if data.query.closed}
            {$content.hideClosed}
          {:else}
            {$content.showClosed({
              declined: $content.declined({ count: closed.declined }).value,
              withdrawn: $content.withdrawn({ count: closed.withdrawn }).value,
            })}
          {/if}
        </Link>
      </div>
      {#if data.query.closed}
        <Card as="ul" divided padding="none">
          {#each closed.options as option (option.id)}
            <li><BookingRow {option} today={data.today} /></li>
          {/each}
        </Card>
      {/if}
    </section>
  {/if}
</div>
