<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import Field from "#lib/components/Field.svelte";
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
  <Field id="name" label={$content.name} error={errors.name}>
    <input id="name" name="name" class="input" value={value("name")} required />
  </Field>
  <Field id="phone" label={$content.phone}>
    <input id="phone" name="phone" type="tel" class="input" value={value("phone")} />
  </Field>
  <Field id="email" label={$content.email}>
    <input id="email" name="email" type="email" class="input" value={value("email")} />
  </Field>
  <div role="group" aria-labelledby="roles-label" class="flex flex-col gap-1.5 sm:col-span-2">
    <span id="roles-label" class="text-sm font-medium">{$content.roles}</span>
    <RolesInput {roles} />
  </div>
  <div class="sm:col-span-2">
    <Field id="notes" label={$content.notes}>
      <textarea id="notes" name="notes" rows="2" class="input">{value("notes")}</textarea>
    </Field>
  </div>
</div>
