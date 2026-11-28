<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { ThumbsUp } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import StatusChip from "#lib/components/StatusChip.svelte";
  import StatusDot from "#lib/components/StatusDot.svelte";
  import { followUpState } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { counterpart, venueMaySayYes } from "../booking";
  import type { BookingOption } from "../booking.types";
  import { datePassed, optionPlace } from "../options";
  import CloseRequestDialog from "./CloseRequestDialog.svelte";
  import OptionMoney from "./OptionMoney.svelte";
  import VenueYesDialog from "./VenueYesDialog.svelte";

  let {
    option,
    today,
    others = [],
  }: { option: BookingOption; today: string; others?: BookingOption[] } = $props();

  const content = useIntlayer("BookingRow");
  const format = useFormat();

  const followUp = $derived(followUpState(option, today));
  const asked = $derived(counterpart(option));
  const toAct = $derived(asked.kind === "act");
  const place = $derived(toAct ? asked.name : optionPlace(option));
  const open = $derived(option.status === "requested" || option.status === "pending");
  const actions = $derived(open && allowed("edit"));
  const passed = $derived(datePassed(option, today));
  const day = (isoDate: string) => format.dayMonth(new Date(`${isoDate}T12:00:00Z`));

  const since = $derived.by(() => {
    if (option.status === "pending" && option.venueAcceptedAt) {
      return [$content.acceptedOn({ date: format.dayMonth(option.venueAcceptedAt) }).value];
    }
    return option.requestedAt
      ? [$content.requestedOn({ date: day(option.requestedAt) }).value]
      : [];
  });
  const venuePlace = $derived(
    option.venue ? optionPlace({ venue: option.venue, title: "" }) : $content.venueOpen.value,
  );
  const who = $derived(
    [...(toAct ? [venuePlace] : []), option.contact ?? $content.infoAddress.value, ...since].join(
      " · ",
    ),
  );

  let withdrawing = $state(false);
  let closing = $state(false);
  let accepting = $state(false);
  let pending = $state(false);
</script>

{#snippet availability()}
  {@const { yes, total, open: waiting, out } = option.availability}
  {#if yes === total && total > 0}
    {$content.allIn({ count: total })}
  {:else}
    {[
      $content.yesCount({ count: yes }).value,
      ...(waiting.length > 0 ? [$content.openNames({ names: format.list(waiting) }).value] : []),
      ...(out.length > 0 ? [$content.outNames({ names: format.list(out) }).value] : []),
    ].join(" · ")}
  {/if}
{/snippet}

{#snippet requestedLine()}
  {#if option.requestedAt}
    {$content.requestedOnShort({ date: day(option.requestedAt) })}
  {/if}
{/snippet}

<div
  class="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-surface-2 lg:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,15rem)_7rem_9.5rem] lg:px-3"
>
  <span class="hidden lg:block"><StatusChip status={option.status} /></span>

  <div class="flex min-w-0 flex-col gap-0.5">
    <a
      href={resolve("/gigs/[id]", { id: option.id })}
      class="flex min-w-0 items-center gap-2 font-semibold after:absolute after:inset-0"
    >
      <span class="lg:hidden"><StatusDot status={option.status} /></span>
      <span class="truncate">{place}</span>
      {#if toAct}<Badge>{$content.support}</Badge>{/if}
      {#if option.openUntil}<Badge tone="neutral">{$content.dateOpen}</Badge>{/if}
    </a>
    <span class="hidden truncate text-sm text-muted lg:block">{who}</span>
  </div>

  <div
    class="col-span-2 row-start-2 flex min-w-0 flex-col gap-0.5 text-sm lg:col-span-1 lg:row-start-auto"
  >
    {#if option.status === "declined"}
      <span class="text-muted">
        {option.outcome ? $content.outcome[asked.kind][option.outcome] : $content.status.declined}
      </span>
      {#if option.note}
        <span class="line-clamp-2 text-muted">{option.note}</span>
      {/if}
    {:else if followUp?.kind === "due" || followUp?.kind === "stale"}
      <span>
        <Badge tone="warning">
          {#if followUp.kind === "stale"}
            {$content.stale({ count: followUp.weeks })}
          {:else if followUp.days === 0}
            {$content.dueToday}
          {:else}
            {$content.dueSince({ count: followUp.days })}
          {/if}
        </Badge>
      </span>
      <span class="hidden text-muted lg:block">{@render availability()}</span>
    {:else if option.status === "pending"}
      <span class="hidden lg:block">
        {$content.bandDecides({
          answered: option.availability.answered,
          total: option.availability.total,
        })}
      </span>
      <span class="text-muted lg:hidden">
        {$content.status.pending} · {$content.bandDecidesShort({
          answered: option.availability.answered,
          total: option.availability.total,
        })}
      </span>
      {#if option.answerBy}
        <span class="hidden text-muted lg:block">
          {$content.answerBy({ date: day(option.answerBy) })}
        </span>
      {/if}
    {:else}
      {#if followUp?.kind === "later"}
        <span class="hidden lg:block">{$content.followUpOn({ date: day(followUp.on) })}</span>
        <span class="text-muted lg:hidden">
          {@render requestedLine()} · {$content.followUpOnShort({ date: day(followUp.on) })}
        </span>
      {:else}
        <span class="text-muted lg:hidden">{@render requestedLine()}</span>
      {/if}
      <span class="hidden text-muted lg:block">{@render availability()}</span>
    {/if}
  </div>

  <div class="flex flex-col items-end gap-0.5 text-sm tabular-nums">
    <OptionMoney {option} />
    {#if option.tripKm !== null}
      <span class="hidden text-muted lg:block">
        <span class="sr-only">{$content.distance}</span>{format.number(Math.round(option.tripKm))} km
      </span>
    {/if}
  </div>

  <div class="relative z-10 hidden justify-end gap-1 lg:flex">
    {#if actions && passed}
      <Button size="sm" onclick={() => (closing = true)}>{$content.closePassed}</Button>
      <CloseRequestDialog
        bind:open={closing}
        outcome="noAnswer"
        gigId={option.id}
        kind={asked.kind}
      />
    {:else if actions && followUp?.kind === "due"}
      <form
        method="POST"
        action="?/followedUp"
        use:enhance={() => {
          pending = true;
          return async ({ update }) => {
            await update();
            pending = false;
          };
        }}
      >
        <input type="hidden" name="id" value={option.id} />
        <Button type="submit" size="sm" loading={pending}>{$content.followedUp}</Button>
      </form>
    {:else if actions && followUp?.kind === "stale"}
      <Button size="sm" onclick={() => (withdrawing = true)}>{$content.withdraw}</Button>
      <CloseRequestDialog
        bind:open={withdrawing}
        outcome="withdrawn"
        gigId={option.id}
        kind={asked.kind}
      />
    {:else if actions}
      <Button size="sm" href={resolve("/gigs/[id]", { id: option.id })}>{$content.open}</Button>
    {/if}
    {#if actions && venueMaySayYes(option, today)}
      <IconButton label={$content.venueYes[asked.kind]} onclick={() => (accepting = true)}>
        <ThumbsUp />
      </IconButton>
      <VenueYesDialog
        bind:open={accepting}
        place={{ name: asked.name, city: option.venue?.city ?? "" }}
        date={option.date}
        openUntil={option.openUntil}
        {today}
        availability={option.availability}
        options={others}
        gigId={option.id}
      />
    {/if}
  </div>
</div>
