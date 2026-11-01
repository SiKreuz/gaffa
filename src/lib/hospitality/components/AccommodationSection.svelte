<script lang="ts">
  import { BedDouble, ExternalLink, MapPin } from "@lucide/svelte";

  import Checkbox from "#lib/components/Checkbox.svelte";
  import Fact from "#lib/components/Fact.svelte";
  import Field from "#lib/components/Field.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";
  import { formatNumber } from "#lib/format.js";
  import { accommodationTypes } from "#lib/labels.js";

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

  const mapsUrl = $derived(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(accommodation.accommodationAddress)}`,
  );
</script>

<Section
  id="accommodation"
  title="Übernachtung"
  icon={BedDouble}
  action="?/accommodation"
  bind:editing
>
  {#snippet summary()}
    <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
      <Fact label="Art"
        >{accommodation.accommodationType === null
          ? "Nicht festgelegt"
          : accommodationTypes[accommodation.accommodationType]}</Fact
      >
      {#if accommodation.accommodationName}<Fact label="Bei / Name"
          >{accommodation.accommodationName}</Fact
        >{/if}
      {#if accommodation.beds !== null}<Fact label="Schlafplätze">{accommodation.beds}</Fact>{/if}
      {#if accommodation.accommodationAddress}
        <Fact label="Adresse" wide>
          <OutboundLink href={mapsUrl} class="inline-flex items-center gap-1 hover:text-accent">
            <MapPin class="size-3.5" />{accommodation.accommodationAddress}
          </OutboundLink>
        </Fact>
      {/if}
      {#if accommodation.checkIn}<Fact label="Check-in ab">{accommodation.checkIn}</Fact>{/if}
      <Fact label="Extras">
        {[
          accommodation.breakfast ? "mit Frühstück" : "",
          accommodation.accommodationPaid ? "zahlt Veranstalter" : "",
        ]
          .filter(Boolean)
          .join(" · ") || "–"}
      </Fact>
      {#if accommodation.accommodationLink}
        <Fact label="Link">
          <OutboundLink
            href={accommodation.accommodationLink}
            class="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Öffnen<ExternalLink class="size-3" />
          </OutboundLink>
        </Fact>
      {/if}
      {#if accommodation.accommodationNotes}<Fact label="Notizen" wide
          >{accommodation.accommodationNotes}</Fact
        >{/if}
    </dl>
  {/snippet}
  {#snippet form()}
    <div class="grid gap-4 sm:grid-cols-2">
      <Field id="accommodationType" label="Art">
        <select
          id="accommodationType"
          name="accommodationType"
          class="input"
          value={accommodation.accommodationType ?? ""}
        >
          <option value="">Nicht festgelegt</option>
          {#each Object.entries(accommodationTypes) as [key, text] (key)}
            <option value={key}>{text}</option>
          {/each}
        </select>
      </Field>
      <Field id="accommodationName" label="Bei / Name">
        <input
          id="accommodationName"
          name="accommodationName"
          class="input"
          value={accommodation.accommodationName}
        />
      </Field>
      <Field id="accommodationAddress" label="Adresse">
        <input
          id="accommodationAddress"
          name="accommodationAddress"
          class="input"
          value={accommodation.accommodationAddress}
        />
      </Field>
      <Field id="accommodationLink" label="Link / Buchung">
        <input
          id="accommodationLink"
          name="accommodationLink"
          class="input"
          value={accommodation.accommodationLink}
        />
      </Field>
      <Field id="beds" label="Schlafplätze" error={errors.beds}>
        <input
          id="beds"
          name="beds"
          class="input"
          inputmode="numeric"
          value={formatNumber(accommodation.beds)}
        />
      </Field>
      <Field id="checkIn" label="Check-in ab" error={errors.checkIn}>
        <input
          id="checkIn"
          name="checkIn"
          type="time"
          class="input"
          value={accommodation.checkIn}
        />
      </Field>
      <div class="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:gap-8">
        <Checkbox name="breakfast" label="Frühstück inklusive" checked={accommodation.breakfast} />
        <Checkbox
          name="accommodationPaid"
          label="Zahlt der Veranstalter"
          checked={accommodation.accommodationPaid}
        />
      </div>
      <div class="sm:col-span-2">
        <Field id="accommodationNotes" label="Notizen">
          <textarea
            id="accommodationNotes"
            name="accommodationNotes"
            rows="2"
            class="input"
            placeholder="Schlafsäcke mitbringen, Schlüsselübergabe …"
            >{accommodation.accommodationNotes}</textarea
          >
        </Field>
      </div>
    </div>
  {/snippet}
</Section>
