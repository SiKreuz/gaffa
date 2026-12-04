<script lang="ts">
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { maxLength } from "#lib/forms.js";
  import { venueIdSchema } from "#lib/ids.js";
  import type { VenueId } from "#lib/ids.js";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";

  import { festivalInputSchema } from "../festival.schema";
  import type { Festival } from "../festival.types";

  type PickedVenue = { id: VenueId; name: string; city: string };

  let {
    festival,
    venues,
    values,
    errors = {},
  }: {
    festival?: Festival;
    venues: PickedVenue[];
    values?: Record<string, string>;
    errors?: Record<string, string>;
  } = $props();

  const content = useIntlayer("FestivalFields");
  const fields = festivalInputSchema.shape;

  const value = (key: "name" | "startDate" | "endDate" | "link" | "notes") =>
    values?.[key] ?? festival?.[key] ?? "";
  function posted(id: string): VenueId | null {
    const parsed = venueIdSchema.safeParse(id);
    return parsed.success ? parsed.data : null;
  }
  let venueId: VenueId | null = $derived(
    values?.venueId === undefined ? (festival?.venueId ?? null) : posted(values.venueId),
  );
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <Field class="sm:col-span-2" label={$content.name} error={errors.name}>
    <Input name="name" value={value("name")} required />
  </Field>
  <Field label={$content.startDate} error={errors.startDate}>
    <DateInput name="startDate" value={value("startDate")} required />
  </Field>
  <Field label={$content.endDate} error={errors.endDate}>
    <DateInput name="endDate" value={value("endDate")} required />
  </Field>
  <Field class="sm:col-span-2" label={$content.venue} hint={$content.venueHint}>
    <VenuePicker {venues} name="venueId" bind:value={venueId} clearable />
  </Field>
  <Field class="sm:col-span-2" label={$content.link} error={errors.link}>
    <Input name="link" value={value("link")} placeholder="https://" />
  </Field>
  <Field class="sm:col-span-2" label={$content.notes}>
    <Textarea name="notes" value={value("notes")} maxlength={maxLength(fields.notes)} />
  </Field>
</div>
