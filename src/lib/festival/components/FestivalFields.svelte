<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { maxLength } from "#lib/forms.js";
  import VenuePicker from "#lib/venue/components/VenuePicker.svelte";

  import { festivalInputSchema } from "../festival.schema";
  import type { Festival } from "../festival.types";

  type PickedVenue = { id: string; name: string; city: string };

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
  let venueId: string | null = $derived(values?.venueId ?? festival?.venueId ?? null);
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <div class="sm:col-span-2">
    <Field label={$content.name} error={errors.name}>
      <Input name="name" value={value("name")} required />
    </Field>
  </div>
  <Field label={$content.startDate} error={errors.startDate}>
    <Input name="startDate" type="date" value={value("startDate")} required />
  </Field>
  <Field label={$content.endDate} error={errors.endDate}>
    <Input name="endDate" type="date" value={value("endDate")} required />
  </Field>
  <div class="sm:col-span-2">
    <Field label={$content.venue} hint={$content.venueHint}>
      <VenuePicker {venues} name="venueId" bind:value={venueId} clearable />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.link} error={errors.link}>
      <Input name="link" value={value("link")} placeholder="https://" />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.notes}>
      <Textarea name="notes" value={value("notes")} maxlength={maxLength(fields.notes)} />
    </Field>
  </div>
</div>
