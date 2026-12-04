<script lang="ts">
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ActRef } from "#lib/act/act.types.js";
  import ActPicker from "#lib/act/components/ActPicker.svelte";
  import type { ContactSummary } from "#lib/contact/contact.types.js";
  import FestivalPicker from "#lib/festival/components/FestivalPicker.svelte";
  import type { FestivalSummary } from "#lib/festival/festival.types.js";
  import type { NewGigStage } from "#lib/gig/newGig.schema.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { ActId, ContactId, FestivalId, VenueId } from "#lib/ids.js";
  import { withCreated } from "#lib/quickCreate.js";
  import type { Created } from "#lib/quickCreate.js";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";
  import type { VenueSummary } from "#lib/venue/venue.types.js";

  import { askedOwner, bookerOf, contactLabel, contactsOf } from "../booking";
  import type { BookingOption } from "../booking.types";

  let {
    to,
    venues,
    acts,
    festivals = [],
    contacts,
    errors,
    venueId = $bindable(null),
    actId = $bindable(null),
    festivalId = $bindable(null),
    onactcreated,
    createdVenues = [],
    onvenuecreated,
    onfestivalcreated,
    stage = "requested",
  }: {
    to: BookingOption["to"];
    venues: VenueSummary[];
    acts: ActRef[];
    festivals?: FestivalSummary[];
    contacts: ContactSummary[];
    errors: Record<string, string>;
    venueId?: VenueId | null;
    actId?: ActId | null;
    festivalId?: FestivalId | null;
    onactcreated: (created: Created<ActId>) => void;
    createdVenues?: Created<VenueId>[];
    onvenuecreated: (created: Created<VenueId>) => void;
    onfestivalcreated?: (created: Created<FestivalId>) => void;
    stage?: NewGigStage;
  } = $props();

  const content = useIntlayer("RequestCounterpart");
  const format = useFormat();
  const festival = $derived(festivals.find((entry) => entry.id === festivalId));
  const toAct = $derived(to === "act");
  const toFestival = $derived(to === "festival");
  const asked = $derived(contactsOf(contacts, askedOwner(to, { venueId, actId, festivalId })));
  let contactId: ContactId | null = $derived(bookerOf(asked)?.id ?? null);
  const contactOptions = $derived(
    asked.map((contact) => ({
      value: contact.id,
      label: contactLabel(contact, (role) => $content.contactRole[role].value),
    })),
  );
</script>

{#if toAct}
  <Field label={$content.act} error={errors.actId}>
    <ActPicker {acts} name="actId" bind:value={actId} oncreated={onactcreated} />
  </Field>
{/if}
{#snippet contactField()}
  <Field
    label={stage === "requested" ? $content.contact : $content.contactAny}
    error={errors.contactId}
  >
    <Combobox
      options={contactOptions}
      name="contactId"
      bind:value={contactId}
      placeholder={$content.infoAddress}
      searchLabel={$content.contactSearch}
      emptyText={$content.contactEmpty}
      title={$content.contactTitle}
      closeLabel={$content.close}
      clearLabel={$content.contactClear}
    />
  </Field>
{/snippet}
{#if toFestival}
  <Field label={$content.festival} error={errors.festivalId}>
    <FestivalPicker
      {festivals}
      name="festivalId"
      bind:value={festivalId}
      oncreated={onfestivalcreated}
    />
  </Field>
  {@render contactField()}
  {#if stage === "requested"}
    <div class="flex flex-col gap-1 rounded-lg border border-dashed border-border p-3">
      <p class="text-sm font-medium">
        {$content.dateOpen}{festival
          ? ` · ${format.dayRange(festival.startDate, festival.endDate)}`
          : ""}
      </p>
      <p class="text-sm text-muted">{$content.dateOpenHint}</p>
    </div>
  {/if}
{:else if toAct}
  {@render contactField()}
{:else}
  <Field label={$content.venue} error={errors.venueId}>
    <VenuePicker
      venues={withCreated<Created<VenueId>>(venues, createdVenues)}
      name="venueId"
      bind:value={venueId}
      oncreated={onvenuecreated}
    />
  </Field>
  {@render contactField()}
{/if}
