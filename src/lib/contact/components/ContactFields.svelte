<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import RolesInput from "#lib/contact/components/RolesInput.svelte";
  import { postedRoles } from "#lib/contact/contact.js";
  import { contactInputSchema } from "#lib/contact/contact.schema.js";
  import type { ContactInput } from "#lib/contact/contact.schema.js";
  import type { Contact } from "#lib/contact/contact.types.js";
  import { maxLength } from "#lib/forms.js";

  let {
    contact,
    values,
    errors = {},
  }: {
    contact?: Contact;
    values?: Record<string, string>;
    errors?: Record<string, string>;
  } = $props();

  const content = useIntlayer("ContactFields");
  const fields = contactInputSchema.shape;

  const value = (key: Exclude<keyof ContactInput, "roles">) =>
    values?.[key] ?? contact?.[key] ?? "";
  const roles = $derived(
    values?.roles === undefined ? (contact?.roles ?? []) : postedRoles(values.roles),
  );
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <Field label={$content.name} error={errors.name}>
    <Input name="name" value={value("name")} required />
  </Field>
  <Field label={$content.phone}>
    <Input name="phone" type="tel" value={value("phone")} maxlength={maxLength(fields.phone)} />
  </Field>
  <Field label={$content.email}>
    <Input name="email" type="email" value={value("email")} maxlength={maxLength(fields.email)} />
  </Field>
  <div class="flex flex-col gap-1.5 sm:col-span-2">
    <Label id="roles-label">{$content.roles}</Label>
    <RolesInput {roles} labelledBy="roles-label" />
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.notes}>
      <Textarea name="notes" value={value("notes")} maxlength={maxLength(fields.notes)} />
    </Field>
  </div>
</div>
