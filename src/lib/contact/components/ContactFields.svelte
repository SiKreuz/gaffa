<script lang="ts">
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import Textarea from "@gigorga/ui/Textarea.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import RolesInput from "#lib/contact/components/RolesInput.svelte";
  import { postedRoles } from "#lib/contact/contact.js";
  import type { ContactInput } from "#lib/contact/contact.schema.js";
  import type { Contact } from "#lib/contact/contact.types.js";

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
    <Input name="phone" type="tel" value={value("phone")} />
  </Field>
  <Field label={$content.email}>
    <Input name="email" type="email" value={value("email")} />
  </Field>
  <div role="group" aria-labelledby="roles-label" class="flex flex-col gap-1.5 sm:col-span-2">
    <Label id="roles-label">{$content.roles}</Label>
    <RolesInput {roles} />
  </div>
  <div class="sm:col-span-2">
    <Field label={$content.notes}>
      <Textarea name="notes" value={value("notes")} />
    </Field>
  </div>
</div>
