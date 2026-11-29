<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActRef } from "#lib/act/act.types.js";
  import type { ContactSummary } from "#lib/contact/contact.types.js";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import { sectionErrors } from "#lib/forms.js";
  import type { FormFailure } from "#lib/forms.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { defaultFollowUpWeeks, filledDates, newDateRow, pickedName } from "../booking";
  import type { BookingOption } from "../booking.types";
  import FollowUpWeeks from "./FollowUpWeeks.svelte";
  import RequestCounterpart from "./RequestCounterpart.svelte";
  import RequestDates from "./RequestDates.svelte";
  import RequestTargetSwitch from "./RequestTargetSwitch.svelte";

  let {
    open = $bindable(false),
    venues,
    acts,
    festivals = [],
    contacts,
    options,
    form = null,
  }: {
    open?: boolean;
    venues: VenueSummary[];
    acts: ActRef[];
    festivals?: FestivalSummary[];
    contacts: ContactSummary[];
    options: BookingOption[];
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("NewRequestDialog");

  let to = $state<BookingOption["to"]>("venue");
  let venueId: VenueSummary["id"] | null = $state(null);
  let actId: ActRef["id"] | null = $state(null);
  let festivalId: FestivalSummary["id"] | null = $state(null);
  const createdActs: typeof acts = $state([]);
  const createdVenues: Pick<VenueSummary, "id" | "name" | "city">[] = $state([]);
  let dates = $state([newDateRow()]);
  let weeks = $state<number>(defaultFollowUpWeeks);
  let pending = $state(false);
  let dismissed = $state(false);
  let formElement: HTMLFormElement;
  const errors = $derived(dismissed ? {} : sectionErrors(form, "create"));
  const toFestival = $derived(to === "festival");
  const requestCount = $derived(toFestival ? 1 : Math.max(1, filledDates(dates).length));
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
    festivalId = null;
    dates = [newDateRow()];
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

<Dialog bind:open={() => open, setOpen} title={$content.title.value} size="lg">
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
    <RequestTargetSwitch bind:to />
    <RequestCounterpart
      {to}
      {venues}
      {acts}
      {festivals}
      {contacts}
      {errors}
      bind:venueId
      bind:actId
      bind:festivalId
      onactcreated={(created) => createdActs.push(created)}
      {createdVenues}
      onvenuecreated={(created) => createdVenues.push(created)}
    />
    {#if !toFestival}
      <Field label={$content.name} error={errors.title} hint={nameHint}>
        <Input name="title" maxlength={200} />
      </Field>
      <RequestDates
        {options}
        {venues}
        created={createdVenues}
        oncreated={(created) => createdVenues.push(created)}
        error={errors.dates}
        support={toAct}
        bind:dates
      />
    {/if}
    <div class="grid gap-4 sm:grid-cols-2">
      <Field label={$content.deal}>
        <Select name="dealType" options={$content.dealType} value="fixedFee" />
      </Field>
      <Field label={$content.fee} error={errors.fee}>
        <Input name="fee" inputmode="decimal" />
      </Field>
    </div>
    <FollowUpWeeks bind:weeks />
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
