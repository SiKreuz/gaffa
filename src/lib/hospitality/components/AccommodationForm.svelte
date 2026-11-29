<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import SegmentedControl from "@gaffa/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gaffa/ui/SegmentedItem.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import AddressPicker from "#lib/address/components/AddressPicker.svelte";
  import ListEditor from "#lib/components/ListEditor.svelte";
  import { lodgingTypes } from "#lib/enums.js";
  import { maxLength } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Member } from "#lib/user/user.types.js";

  import {
    guestCandidates,
    moveGuest,
    needsPicking,
    otherSpotLabels,
    placing,
    spotAddress,
    spotLabel,
  } from "../accommodation";
  import { lodgingInputSchema } from "../hospitality.schema";
  import type { LodgingFormRow } from "../hospitality.schema";
  import type { GigAccommodation } from "../hospitality.types";
  import GuestPicker from "./GuestPicker.svelte";

  let {
    accommodation,
    coming,
    members,
    onlyGuest,
    errors,
  }: {
    accommodation: GigAccommodation;
    coming: UserId[];
    members: Member[];
    onlyGuest?: UserId;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("AccommodationForm");
  const format = useFormat();
  const fields = lodgingInputSchema.shape;

  let notNeeded = $derived(accommodation.notNeeded);

  const initial = $derived(
    accommodation.spots.map((spot): LodgingFormRow => ({
      id: spot.id,
      type: spot.type ?? "",
      name: spot.name,
      address: spot.address,
      contact: spot.contact,
      link: spot.link,
      beds: format.number(spot.beds),
      checkIn: spot.checkIn,
      breakfast: spot.breakfast,
      paid: spot.paid,
      notes: spot.notes,
      guestIds: [...spot.guestIds],
      lat: spot.lat,
      lon: spot.lon,
    })),
  );

  const blank = (): LodgingFormRow => ({
    id: "",
    type: "",
    name: "",
    address: "",
    contact: "",
    link: "",
    beds: "",
    checkIn: "",
    breakfast: false,
    paid: false,
    notes: "",
    guestIds: [],
    lat: null,
    lon: null,
  });

  const rowLabel = (row: LodgingFormRow, position: number) =>
    spotLabel(row, position, {
      type: (type) => $content.lodgingType[type].value,
      numbered: (number) => $content.numbered({ number }).value,
    });
</script>

<div class="flex flex-col gap-4">
  <SegmentedControl label={$content.need} class="self-start">
    <SegmentedItem active={!notNeeded} onclick={() => (notNeeded = false)}>
      {$content.needed}
    </SegmentedItem>
    <SegmentedItem active={notNeeded} onclick={() => (notNeeded = true)}>
      {$content.notNeeded}
    </SegmentedItem>
  </SegmentedControl>
  <input type="hidden" name="notNeeded" value={notNeeded ? "on" : ""} />
  <div class="flex flex-col gap-4" hidden={notNeeded}>
    <ListEditor name="spots" {initial} {blank} addLabel={$content.addSpot}>
      {#snippet row(item: LodgingFormRow, index: number, rows: LodgingFormRow[])}
        <fieldset class="flex min-w-0 flex-col gap-3 p-1">
          <Label as="legend">{rowLabel(item, index)}</Label>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={$content.type}>
              <Select bind:value={item.type}>
                <option value="">{$content.notSet}</option>
                {#each lodgingTypes as key (key)}
                  <option value={key}>{$content.lodgingType[key]}</option>
                {/each}
              </Select>
            </Field>
            <Field label={$content.name}>
              <Input bind:value={item.name} maxlength={maxLength(fields.name)} />
            </Field>
            <Field
              label={$content.address}
              error={needsPicking(item) ? $content.addressNotPicked.value : undefined}
            >
              <AddressPicker value={spotAddress(item)} onchange={placing(item)} />
            </Field>
            <Field label={$content.contact}>
              <Input bind:value={item.contact} maxlength={maxLength(fields.contact)} />
            </Field>
            <Field label={$content.beds}>
              <Input bind:value={item.beds} inputmode="numeric" />
            </Field>
            <Field label={$content.checkIn}>
              <Input bind:value={item.checkIn} type="time" />
            </Field>
            <div class="sm:col-span-2">
              <Field label={$content.notes}>
                <Textarea
                  bind:value={item.notes}
                  placeholder={$content.notesPlaceholder}
                  maxlength={maxLength(fields.notes)}
                />
              </Field>
            </div>
          </div>
          <details class="flex flex-col gap-3 text-sm" open={Boolean(errors.spots)}>
            <summary class="cursor-pointer text-muted">{$content.more}</summary>
            <div class="grid items-end gap-3 sm:grid-cols-2">
              <Field label={$content.linkOrBooking}>
                <Input bind:value={item.link} />
              </Field>
              <div class="flex flex-col gap-2">
                <Checkbox label={$content.breakfastIncluded} bind:checked={item.breakfast} />
                <Checkbox label={$content.paidByPromoter} bind:checked={item.paid} />
              </div>
            </div>
          </details>
          <GuestPicker
            candidates={guestCandidates(members, coming, rows, onlyGuest)}
            guestIds={item.guestIds}
            elsewhere={otherSpotLabels(rows, index, rowLabel)}
            ontoggle={(memberId) => moveGuest(rows, index, memberId)}
          />
        </fieldset>
      {/snippet}
    </ListEditor>
  </div>
  {#if errors.spots}<Message tone="danger">{errors.spots}</Message>{/if}
</div>
