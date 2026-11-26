<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ContactSummary } from "#lib/contact/contact.types.js";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { defaultFollowUpWeeks, filledDates, followUpWeeks, pickedName } from "../booking";
  import type { BookingOption } from "../booking.types";
  import RequestCounterpart from "./RequestCounterpart.svelte";
  import RequestDates from "./RequestDates.svelte";

  let {
    open = $bindable(false),
    venues,
    acts,
    contacts,
    options,
    form = null,
  }: {
    open?: boolean;
    venues: VenueSummary[];
    acts: { id: string; name: string }[];
    contacts: ContactSummary[];
    options: BookingOption[];
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("NewRequestDialog");

  let to = $state<BookingOption["to"]>("venue");
  const targets = ["venue", "act"] as const satisfies readonly BookingOption["to"][];
  let venueId: string | null = $state(null);
  let actId: string | null = $state(null);
  const createdActs: typeof acts = $state([]);
  let dates = $state([""]);
  let weeks = $state<number>(defaultFollowUpWeeks);
  let pending = $state(false);
  let dismissed = $state(false);
  let formElement: HTMLFormElement;
  const errors = $derived(dismissed ? {} : sectionErrors(form, "create"));
  const requestCount = $derived(Math.max(1, filledDates(dates).length));
  const band = $derived(pickedName(acts, createdActs, actId));
  const toAct = $derived(to === "act");
  const nameHint = $derived(
    toAct ? $content.nameHintAct({ band: band ?? $content.act.value }) : $content.nameHint,
  );

  function reset() {
    formElement.reset();
    to = "venue";
    venueId = null;
    actId = null;
    dates = [""];
    weeks = defaultFollowUpWeeks;
  }

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      reset();
      dismissed = true;
    }
  }
</script>

<Button variant="primary" size="md" class="hidden sm:inline-flex" onclick={() => (open = true)}>
  <Plus />
  {$content.title}
</Button>
<IconButton label={$content.title} class="sm:hidden" onclick={() => (open = true)}>
  <Plus />
</IconButton>

<Dialog bind:open={() => open, setOpen} title={$content.title.value} class="max-w-lg">
  <form
    method="POST"
    action="?/create"
    class="flex flex-col gap-5"
    bind:this={formElement}
    use:enhance={() => {
      pending = true;
      dismissed = false;
      return async ({ result, update }) => {
        await update();
        pending = false;
        if (result.type === "success") {
          setOpen(false);
        }
      };
    }}
  >
    <div class="flex flex-col gap-2">
      <Label as="span">{$content.to}</Label>
      <SegmentedControl label={$content.to} size="sm" class="self-start">
        {#each targets as target (target)}
          <SegmentedItem active={to === target} onclick={() => (to = target)}>
            {target === "act" ? $content.toAct : $content.toVenue}
          </SegmentedItem>
        {/each}
      </SegmentedControl>
      <input type="hidden" name="to" value={to} />
    </div>
    <RequestCounterpart
      {to}
      {venues}
      {acts}
      {contacts}
      {errors}
      bind:venueId
      bind:actId
      onactcreated={(created) => createdActs.push(created)}
    />
    <Field label={$content.name} error={errors.title} hint={nameHint}>
      <Input name="title" maxlength={200} />
    </Field>
    <RequestDates {options} error={errors.dates} support={toAct} bind:dates />
    <div class="grid gap-4 sm:grid-cols-2">
      <Field label={$content.deal}>
        <Select name="dealType" options={$content.dealType} value="fixedFee" />
      </Field>
      <Field label={$content.fee} error={errors.fee}>
        <Input name="fee" inputmode="decimal" />
      </Field>
    </div>
    <div class="flex flex-col gap-2">
      <Label as="span">{$content.followUp}</Label>
      <SegmentedControl label={$content.followUp} size="sm" class="self-start">
        {#each followUpWeeks as count (count)}
          <SegmentedItem active={weeks === count} onclick={() => (weeks = count)}>
            {$content.weeks({ count })}
          </SegmentedItem>
        {/each}
      </SegmentedControl>
      <input type="hidden" name="followUpWeeks" value={weeks} />
    </div>
    <Field label={$content.note}>
      <Textarea name="note" rows={3} maxlength={5000} />
    </Field>
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={pending}>
        {$content.submit({ count: requestCount })}
      </Button>
    </div>
  </form>
</Dialog>
