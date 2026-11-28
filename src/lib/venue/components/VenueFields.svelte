<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { AddressSearch } from "#lib/address/addressSearch.js";
  import AddressPicker from "#lib/address/components/AddressPicker.svelte";
  import { maxLength } from "#lib/forms.js";
  import { venueAddress } from "#lib/venue/venue.js";
  import { venueFieldsSchema } from "#lib/venue/venue.schema.js";
  import type { VenueInput } from "#lib/venue/venue.schema.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  let {
    venue,
    values,
    errors = {},
    search,
  }: {
    venue?: Venue;
    values?: Record<string, string>;
    errors?: Record<string, string>;
    search?: AddressSearch;
  } = $props();

  const content = useIntlayer("VenueFields");
  const fields = venueFieldsSchema.shape;
  const addressNames = {
    street: "address",
    postalCode: "postalCode",
    city: "city",
    lat: "lat",
    lon: "lon",
  };

  const value = (key: keyof VenueInput) => values?.[key] ?? String(venue?.[key] ?? "");
  const address = $derived(venueAddress(venue, values));
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <div class="sm:col-span-2">
    <Field label={$content.name} error={errors.name}>
      <Input name="name" value={value("name")} required />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.address} error={errors.address}>
      <AddressPicker value={address} names={addressNames} {search} />
    </Field>
  </div>
  <Field label={$content.capacity} error={errors.capacity}>
    <Input name="capacity" inputmode="numeric" value={value("capacity")} />
  </Field>
  <Field label={$content.stage}>
    <Input
      name="stage"
      value={value("stage")}
      placeholder={$content.stagePlaceholder}
      maxlength={maxLength(fields.stage)}
    />
  </Field>
  <div class="sm:col-span-2">
    <Field label={$content.website} error={errors.website}>
      <Input name="website" value={value("website")} />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.loadIn}>
      <Textarea name="loadIn" value={value("loadIn")} maxlength={maxLength(fields.loadIn)} />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.notes}>
      <Textarea name="notes" value={value("notes")} maxlength={maxLength(fields.notes)} />
    </Field>
  </div>
</div>
