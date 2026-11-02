<script lang="ts">
  import { BedDouble, ExternalLink, MapPin } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Checkbox from "#lib/components/Checkbox.svelte";
  import Fact from "#lib/components/Fact.svelte";
  import Field from "#lib/components/Field.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import { accommodationTypes, keys } from "#lib/labels.js";

  import type { GigAccommodation } from "../hospitality.types";

  let {
    accommodation,
    errors,
    editing = $bindable(false),
  }: {
    accommodation: GigAccommodation;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("AccommodationSection");
  const format = useFormat();

  const mapsUrl = $derived(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(accommodation.accommodationAddress)}`,
  );
</script>

<Section
  id="accommodation"
  title={$content.title}
  icon={BedDouble}
  action="?/accommodation"
  bind:editing
>
  {#snippet summary()}
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      <Fact label={$content.type}
        >{accommodation.accommodationType === null
          ? $content.notSet
          : $content.accommodationType[accommodation.accommodationType]}</Fact
      >
      {#if accommodation.accommodationName}<Fact label={$content.name}
          >{accommodation.accommodationName}</Fact
        >{/if}
      {#if accommodation.beds !== null}<Fact label={$content.beds}>{accommodation.beds}</Fact>{/if}
      {#if accommodation.accommodationAddress}
        <Fact label={$content.address} wide>
          <OutboundLink href={mapsUrl} class="inline-flex items-center gap-1 hover:text-accent">
            <MapPin class="size-3.5" />{accommodation.accommodationAddress}
          </OutboundLink>
        </Fact>
      {/if}
      {#if accommodation.checkIn}<Fact label={$content.checkIn}>{accommodation.checkIn}</Fact>{/if}
      <Fact label={$content.extras}>
        {[
          accommodation.breakfast ? $content.withBreakfast.value : "",
          accommodation.accommodationPaid ? $content.promoterPays.value : "",
        ]
          .filter(Boolean)
          .join(" · ") || "–"}
      </Fact>
      {#if accommodation.accommodationLink}
        <Fact label={$content.link}>
          <OutboundLink
            href={accommodation.accommodationLink}
            class="inline-flex items-center gap-1 text-accent hover:underline"
          >
            {$content.open}<ExternalLink class="size-3" />
          </OutboundLink>
        </Fact>
      {/if}
      {#if accommodation.accommodationNotes}<Fact label={$content.notes} wide
          >{accommodation.accommodationNotes}</Fact
        >{/if}
    </dl>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-2">
      <Field id="accommodationType" label={$content.type}>
        <select
          id="accommodationType"
          name="accommodationType"
          class="input"
          value={accommodation.accommodationType ?? ""}
        >
          <option value="">{$content.notSet}</option>
          {#each keys(accommodationTypes) as key (key)}
            <option value={key}>{$content.accommodationType[key]}</option>
          {/each}
        </select>
      </Field>
      <Field id="accommodationName" label={$content.name}>
        <input
          id="accommodationName"
          name="accommodationName"
          class="input"
          value={accommodation.accommodationName}
        />
      </Field>
      <Field id="accommodationAddress" label={$content.address}>
        <input
          id="accommodationAddress"
          name="accommodationAddress"
          class="input"
          value={accommodation.accommodationAddress}
        />
      </Field>
      <Field id="accommodationLink" label={$content.linkOrBooking}>
        <input
          id="accommodationLink"
          name="accommodationLink"
          class="input"
          value={accommodation.accommodationLink}
        />
      </Field>
      <Field id="beds" label={$content.beds} error={errors.beds}>
        <input
          id="beds"
          name="beds"
          class="input"
          inputmode="numeric"
          value={format.number(accommodation.beds)}
        />
      </Field>
      <Field id="checkIn" label={$content.checkIn} error={errors.checkIn}>
        <input
          id="checkIn"
          name="checkIn"
          type="time"
          class="input"
          value={accommodation.checkIn}
        />
      </Field>
      <div class="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:gap-8">
        <Checkbox
          name="breakfast"
          label={$content.breakfastIncluded}
          checked={accommodation.breakfast}
        />
        <Checkbox
          name="accommodationPaid"
          label={$content.paidByPromoter}
          checked={accommodation.accommodationPaid}
        />
      </div>
      <div class="sm:col-span-2">
        <Field id="accommodationNotes" label={$content.notes}>
          <textarea
            id="accommodationNotes"
            name="accommodationNotes"
            rows="2"
            class="input"
            placeholder={$content.notesPlaceholder}>{accommodation.accommodationNotes}</textarea
          >
        </Field>
      </div>
    </div>
  {/snippet}
</Section>
