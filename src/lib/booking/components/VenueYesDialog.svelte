<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { festivalDays } from "#lib/festival/festival.js";
  import { failureMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { GigId } from "#lib/ids.js";

  import { venueYesDefault, withdrawnByDefault } from "../booking";
  import type { Availability, BookingOption } from "../booking.types";
  import { overlaps } from "../options";
  import WithdrawOptions from "./WithdrawOptions.svelte";

  let {
    open = $bindable(false),
    place,
    date,
    openUntil = null,
    today = "",
    availability,
    options,
    gigId,
    engineerOpen = false,
    houseEngineer = false,
  }: {
    open?: boolean;
    place: { name: string; city: string };
    date: string;
    openUntil?: string | null;
    today?: string;
    availability: Availability;
    options: BookingOption[];
    gigId?: GigId;
    engineerOpen?: boolean;
    houseEngineer?: boolean;
  } = $props();

  const content = useIntlayer("VenueYesDialog");
  const format = useFormat();

  let next = $derived<string>(venueYesDefault(availability));
  let chosen = $state<GigId[] | null>(null);
  const relevant = $derived(
    openUntil === null
      ? options
      : options.filter((option) => days.some((day) => overlaps(option, { date: day }))),
  );
  const relevantIds = $derived(new Set(relevant.map((option) => option.id)));
  const selected = $derived(
    (chosen ?? withdrawnByDefault(next, relevant)).filter((id) => relevantIds.has(id)),
  );
  let pending = $state(false);
  const offered = $derived(
    openUntil === null
      ? []
      : festivalDays({ startDate: date, endDate: openUntil }).filter((day) => day >= today),
  );
  let days = $state<string[]>([]);
  const missingDay = $derived(openUntil !== null && days.length === 0);

  function toggleDay(day: string, checked: boolean) {
    days = offered.filter((entry) => (entry === day ? checked : days.includes(entry)));
  }
  let error = $state<string | null>(null);
  let failure = $state<SaveFailure | null>(null);

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      error = null;
      failure = null;
      chosen = null;
      days = [];
    }
  }

  const subtitle = $derived(
    [openUntil === null ? format.longDate(date) : format.dayRange(date, openUntil), place.city]
      .filter(Boolean)
      .join(" · "),
  );
  const confirmHint = $derived(
    availability.total > 0 && availability.yes === availability.total
      ? $content.everyoneIn({ count: availability.total }).value
      : $content.yesSoFar({ yes: availability.yes, total: availability.total }).value,
  );
  const submit = $derived.by(() => {
    const count = selected.length;
    if (next === "confirm") {
      return count > 0 ? $content.submitConfirmWithdrawing({ count }) : $content.submitConfirm;
    }
    return count > 0 ? $content.submitOfferWithdrawing({ count }) : $content.submitOffer;
  });
</script>

<Dialog
  bind:open={() => open, setOpen}
  title={$content.title({ venue: place.name }).value}
  size="md"
>
  <form
    method="POST"
    action="?/venueYes"
    class="flex flex-col gap-5"
    {@attach enhance(
      () => {
        pending = true;
        error = null;
        return async ({ result, update }) => {
          await update();
          pending = false;
          setOpen(result.type !== "success");
          error = result.type === "failure" ? failureMessage(result.data) : null;
        };
      },
      { onfailure: (next) => (failure = next) },
    )}
  >
    {#if gigId}
      <input type="hidden" name="id" value={gigId} />
    {/if}
    <p class="text-sm text-muted">{subtitle}</p>
    {#if openUntil !== null}
      <fieldset class="flex flex-col gap-2">
        <Label as="legend" class="mb-2">{$content.daysLegend}</Label>
        <div class="grid gap-2 sm:grid-cols-3">
          {#each offered as day (day)}
            <Checkbox
              label={format.shortDay(day)}
              bind:checked={() => days.includes(day), (checked) => toggleDay(day, checked)}
            />
          {/each}
        </div>
        <p class="text-sm text-muted" aria-live="polite">
          {missingDay ? $content.pickDay : $content.daysChosen({ count: days.length })}
        </p>
      </fieldset>
    {/if}
    <input type="hidden" name="days" value={JSON.stringify(days)} />
    <fieldset class="flex flex-col gap-2">
      <Label as="legend" class="mb-2">{$content.legend}</Label>
      <RadioCard
        name="next"
        value="confirm"
        bind:group={next}
        label={$content.confirm}
        description={confirmHint}
      />
      <RadioCard
        name="next"
        value="offer"
        bind:group={next}
        label={$content.offer}
        description={$content.offerHint}
      />
    </fieldset>
    {#if relevant.length > 0}
      <WithdrawOptions
        {date}
        options={relevant}
        bind:selected={() => selected, (ids) => (chosen = ids)}
      />
    {/if}
    {#if engineerOpen && next === "confirm"}
      <p class="text-sm text-warning">{$content.withoutEngineer}</p>
    {:else if days.length > 1 && !houseEngineer && next === "confirm"}
      <p class="text-sm text-warning">{$content.furtherDaysWithoutEngineer}</p>
    {/if}
    {#if error}
      <Message tone="danger">{error}</Message>
    {/if}
    <SaveFailed {failure} />
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={pending} disabled={missingDay}>
        {submit}
      </Button>
    </div>
  </form>
</Dialog>
