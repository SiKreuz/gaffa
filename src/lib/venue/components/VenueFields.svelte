<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { maxLength } from "#lib/forms.js";
  import { venueInputSchema } from "#lib/venue/venue.schema.js";
  import type { VenueInput } from "#lib/venue/venue.schema.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  let {
    venue,
    values,
    errors = {},
  }: { venue?: Venue; values?: Record<string, string>; errors?: Record<string, string> } = $props();

  const content = useIntlayer("VenueFields");
  const fields = venueInputSchema.shape;

  const value = (key: keyof VenueInput) => values?.[key] ?? String(venue?.[key] ?? "");
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <div class="sm:col-span-2">
    <Field label={$content.name} error={errors.name}>
      <Input name="name" value={value("name")} required />
    </Field>
  </div>
  <Field label={$content.address}>
    <Input name="address" value={value("address")} maxlength={maxLength(fields.address)} />
  </Field>
  <div class="grid grid-cols-[6rem_minmax(0,1fr)] gap-4">
    <Field label={$content.postalCode}>
      <Input
        name="postalCode"
        inputmode="numeric"
        autocomplete="postal-code"
        value={value("postalCode")}
        maxlength={maxLength(fields.postalCode)}
      />
    </Field>
    <Field label={$content.city}>
      <Input name="city" value={value("city")} maxlength={maxLength(fields.city)} />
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
