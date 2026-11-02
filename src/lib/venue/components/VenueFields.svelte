<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
  import type { VenueInput } from "#lib/venue/venue.schema.js";
  import type { Venue } from "#lib/venue/venue.types.js";

  let {
    venue,
    values,
    errors = {},
  }: { venue?: Venue; values?: Record<string, string>; errors?: Record<string, string> } = $props();

  const content = useIntlayer("VenueFields");

  const value = (key: keyof VenueInput) => values?.[key] ?? String(venue?.[key] ?? "");
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <div class="sm:col-span-2">
    <Field id="name" label={$content.name} error={errors.name}>
      <input id="name" name="name" class="input" value={value("name")} required />
    </Field>
  </div>
  <Field id="address" label={$content.address}>
    <input id="address" name="address" class="input" value={value("address")} />
  </Field>
  <Field id="city" label={$content.city}>
    <input id="city" name="city" class="input" value={value("city")} />
  </Field>
  <Field id="capacity" label={$content.capacity} error={errors.capacity}>
    <input
      id="capacity"
      name="capacity"
      class="input"
      inputmode="numeric"
      value={value("capacity")}
    />
  </Field>
  <Field id="stage" label={$content.stage}>
    <input
      id="stage"
      name="stage"
      class="input"
      value={value("stage")}
      placeholder={$content.stagePlaceholder}
    />
  </Field>
  <div class="sm:col-span-2">
    <Field id="website" label={$content.website}>
      <input id="website" name="website" class="input" value={value("website")} />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field id="loadIn" label={$content.loadIn}>
      <textarea id="loadIn" name="loadIn" rows="2" class="input">{value("loadIn")}</textarea>
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field id="notes" label={$content.notes}>
      <textarea id="notes" name="notes" rows="2" class="input">{value("notes")}</textarea>
    </Field>
  </div>
</div>
