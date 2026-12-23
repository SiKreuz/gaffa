<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Plus, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { NewGigStage } from "#lib/gig/newGig.schema.js";
  import type { VenueId } from "#lib/ids.js";
  import { withCreated } from "#lib/quickCreate.js";
  import type { Created } from "#lib/quickCreate.js";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";

  import { filledDates, newDateRow } from "../booking";
  import type { RequestDate } from "../booking.schema";
  import type { BookingOption } from "../booking.types";
  import { dateHint } from "../dateHint";

  let {
    options,
    venues = [],
    created = [],
    oncreated,
    dates = $bindable([newDateRow()]),
    error,
    support = false,
    stage = "requested",
  }: {
    options: BookingOption[];
    venues?: Created<VenueId>[];
    created?: Created<VenueId>[];
    oncreated?: (venue: Created<VenueId>) => void;
    dates?: RequestDate[];
    error?: string;
    support?: boolean;
    stage?: NewGigStage;
  } = $props();

  const content = useIntlayer("RequestDates");
  const hints = $derived(dates.map((row) => dateHint(options, row.date)));
  const choices = $derived(withCreated(venues, created));
  const single = $derived(stage === "confirmed");
</script>

<fieldset class="flex flex-col gap-2">
  <Label as="legend" class="mb-2">{single ? $content.date : $content.dates}</Label>
  {#if support}
    <div
      class="hidden grid-cols-[10rem_minmax(0,1fr)_2.5rem] gap-2 text-xs text-muted sm:grid"
      aria-hidden="true"
    >
      <span>{$content.dateColumn}</span>
      <span>{$content.venueColumn}</span>
    </div>
  {/if}
  <div class={["flex flex-col", support ? "divide-y divide-border sm:divide-y-0" : "gap-2"]}>
    {#each dates as row, index (row)}
      {const hint = $derived(hints[index])}
      <div class={["flex flex-col gap-1", support && "py-3 first:pt-0 sm:py-1 sm:first:pt-0"]}>
        <div
          class={support
            ? "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_2.5rem]"
            : "flex items-center gap-2"}
        >
          <DateInput
            aria-label={single ? $content.date : $content.dateLabel({ number: index + 1 })}
            bind:value={row.date}
            class="flex-1"
          />
          {#if support}
            <div class="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              <VenuePicker
                venues={choices}
                label={$content.venueLabel({ number: index + 1 }).value}
                clearable
                bind:value={row.venueId}
                {oncreated}
              />
            </div>
          {/if}
          {#if dates.length > 1 && !single}
            <IconButton
              label={$content.removeDate({ number: index + 1 })}
              class={support ? "col-start-2 row-start-1 sm:col-start-3" : undefined}
              onclick={() => dates.splice(index, 1)}
            >
              <Trash2 />
            </IconButton>
          {/if}
        </div>
        {#if hint}
          <p class="flex flex-wrap gap-x-3 text-xs text-warning">
            {#if hint.options > 0}<span>{$content.otherOptions({ count: hint.options })}</span>{/if}
            {#if hint.confirmed !== null}
              <span>{$content.confirmedOnDate({ title: hint.confirmed })}</span>
            {/if}
          </p>
        {/if}
      </div>
    {/each}
  </div>
  {#if stage === "confirmed"}
    {#if support}<p class="text-xs text-muted">{$content.singleSupportHint}</p>{/if}
  {:else}
    <Button variant="subtle" size="sm" class="self-start" onclick={() => dates.push(newDateRow())}>
      <Plus />
      {$content.addDate}
    </Button>
    <p class="text-xs text-muted">{support ? $content.supportHint[stage] : $content.hint[stage]}</p>
  {/if}
  {#if error}
    <Message tone="danger">{error}</Message>
  {/if}
  <input type="hidden" name="dates" value={JSON.stringify(filledDates(dates))} />
</fieldset>
