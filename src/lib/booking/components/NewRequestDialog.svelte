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
  import { findVenue, venueChoices } from "#lib/venue/venue.js";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { bookerOf, defaultFollowUpWeeks, filledDates, followUpWeeks } from "../booking";
  import type { BookingOption } from "../booking.types";
  import RequestDates from "./RequestDates.svelte";

  let {
    open = $bindable(false),
    venues,
    contacts,
    options,
    form = null,
  }: {
    open?: boolean;
    venues: VenueSummary[];
    contacts: ContactSummary[];
    options: BookingOption[];
    form?: Partial<FormFailure> | null;
  } = $props();

  const content = useIntlayer("NewRequestDialog");

  let venueName = $state("");
  let dates = $state([""]);
  let weeks = $state<number>(defaultFollowUpWeeks);
  let pending = $state(false);
  let dismissed = $state(false);
  let formElement: HTMLFormElement;
  const errors = $derived(dismissed ? {} : sectionErrors(form, "create"));
  const requestCount = $derived(Math.max(1, filledDates(dates).length));
  const choices = $derived(venueChoices(venues));
  const venue = $derived(findVenue(venues, venueName));
  const venueContacts = $derived(contacts.filter((contact) => contact.venueId === venue?.id));
  let contactId = $derived(bookerOf(venueContacts)?.id ?? "");

  const contactLabel = (contact: ContactSummary) =>
    [contact.name, ...contact.roles.map((role) => $content.contactRole[role].value)].join(" · ");

  function reset() {
    formElement.reset();
    venueName = "";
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
    <Field
      label={$content.venue}
      error={errors.venueName}
      hint={venueName.trim() && venue === undefined ? $content.newVenue : undefined}
    >
      <Input
        name="venueName"
        list="request-venues"
        autocomplete="off"
        required
        bind:value={venueName}
      />
      <datalist id="request-venues">
        {#each choices as { venue: choice, value } (choice.id)}
          <option {value}>{choice.city}</option>
        {/each}
      </datalist>
    </Field>
    <Field label={$content.contact} error={errors.contactId}>
      <Select name="contactId" bind:value={contactId}>
        <option value="">{$content.infoAddress}</option>
        {#each venueContacts as contact (contact.id)}
          <option value={contact.id}>{contactLabel(contact)}</option>
        {/each}
      </Select>
    </Field>
    <Field label={$content.name} error={errors.title} hint={$content.nameHint}>
      <Input name="title" maxlength={200} />
    </Field>
    <RequestDates {options} error={errors.dates} bind:dates />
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
