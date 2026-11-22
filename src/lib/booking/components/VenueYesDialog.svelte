<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import RadioCard from "@gaffa/ui/RadioCard.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { failureMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { venueYesDefault, withdrawnByDefault } from "../booking";
  import type { Availability, BookingOption } from "../booking.types";
  import WithdrawOptions from "./WithdrawOptions.svelte";

  let {
    open = $bindable(false),
    place,
    date,
    availability,
    options,
    gigId,
  }: {
    open?: boolean;
    place: { name: string; city: string };
    date: string;
    availability: Availability;
    options: BookingOption[];
    gigId?: string;
  } = $props();

  const content = useIntlayer("VenueYesDialog");
  const format = useFormat();

  let next = $derived<string>(venueYesDefault(availability));
  let chosen = $state<string[] | null>(null);
  const selected = $derived(chosen ?? withdrawnByDefault(next, options));
  let pending = $state(false);
  let error = $state<string | null>(null);

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      error = null;
      chosen = null;
    }
  }

  const subtitle = $derived([format.longDate(date), place.city].filter(Boolean).join(" · "));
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
  class="max-w-md"
>
  <form
    method="POST"
    action="?/venueYes"
    class="flex flex-col gap-5"
    use:enhance={() => {
      pending = true;
      error = null;
      return async ({ result, update }) => {
        await update();
        pending = false;
        setOpen(result.type !== "success");
        error = result.type === "failure" ? failureMessage(result.data) : null;
      };
    }}
  >
    {#if gigId}
      <input type="hidden" name="id" value={gigId} />
    {/if}
    <p class="text-sm text-muted">{subtitle}</p>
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
    {#if options.length > 0}
      <WithdrawOptions {date} {options} bind:selected={() => selected, (ids) => (chosen = ids)} />
    {/if}
    {#if error}
      <Message tone="danger">{error}</Message>
    {/if}
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={pending}>{submit}</Button>
    </div>
  </form>
</Dialog>
