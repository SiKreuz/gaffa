<script lang="ts">
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { Rehearsal } from "../rehearsal.types";

  let { rehearsal, errors }: { rehearsal?: Rehearsal | undefined; errors: Record<string, string> } =
    $props();

  const content = useIntlayer("RehearsalFields");
</script>

<div class="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
  <Field label={$content.date} error={errors.date}>
    <Input name="date" type="date" value={rehearsal?.date ?? ""} required />
  </Field>
  <Field label={$content.start} error={errors.start}>
    <Input name="start" type="time" value={rehearsal?.start ?? ""} required />
  </Field>
  <Field label={$content.end} error={errors.end}>
    <Input name="end" type="time" value={rehearsal?.end ?? ""} required />
  </Field>
</div>
<Field label={$content.place} error={errors.place}>
  <Input name="place" value={rehearsal?.place ?? ""} />
</Field>
<Field label={$content.note} error={errors.notes}>
  <Input name="notes" value={rehearsal?.notes ?? ""} />
</Field>
