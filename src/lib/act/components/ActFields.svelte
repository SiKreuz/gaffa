<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { maxLength } from "#lib/forms.js";

  import { actInputSchema } from "../act.schema";
  import type { ActInput } from "../act.schema";
  import type { Act } from "../act.types";

  let {
    act,
    values,
    errors = {},
  }: { act?: Act; values?: Record<string, string>; errors?: Record<string, string> } = $props();

  const content = useIntlayer("ActFields");
  const fields = actInputSchema.shape;

  const value = (key: keyof ActInput) => values?.[key] ?? act?.[key] ?? "";
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <Field label={$content.name} error={errors.name}>
    <Input name="name" value={value("name")} required />
  </Field>
  <Field label={$content.city}>
    <Input name="city" value={value("city")} maxlength={maxLength(fields.city)} />
  </Field>
  <div class="sm:col-span-2">
    <Field label={$content.link} error={errors.link}>
      <Input name="link" value={value("link")} placeholder={$content.linkPlaceholder} />
    </Field>
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.notes}>
      <Textarea name="notes" value={value("notes")} maxlength={maxLength(fields.notes)} />
    </Field>
  </div>
</div>
