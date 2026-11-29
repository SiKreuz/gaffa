<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import { contactIdSchema } from "#lib/ids.js";
  import type { ContactId } from "#lib/ids.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  import type { ContactSummary } from "../contact.types";

  let {
    contacts,
    value = $bindable(null),
    name,
    label,
    quickCreate = (fields) =>
      quickCreateAt(`${resolve("/contacts")}?/quickCreate`, contactIdSchema)(fields),
    oncreated,
    onchange,
    class: className,
  }: {
    contacts: Pick<ContactSummary, "id" | "name" | "roles">[];
    value?: ContactId | null;
    name?: string;
    label?: string;
    quickCreate?: QuickCreate<ContactId>;
    oncreated?: (created: Created<ContactId>) => void;
    onchange?: (value: ContactId | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("ContactPicker");
  const entities = $derived(
    contacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      city: contact.roles.map((role) => $content.contactRole[role].value).join(", "),
    })),
  );
</script>

<EntityPicker
  {entities}
  bind:value
  {name}
  {label}
  {quickCreate}
  {oncreated}
  {onchange}
  class={className}
  placeholder={$content.placeholder}
  searchLabel={$content.search}
  emptyText={$content.empty}
  title={$content.title}
  createLabel={(query: string) => $content.createLabel({ query }).value}
  createTitle={$content.createTitle}
  createHint={$content.createHint}
  fields={[
    { key: "phone", label: $content.phone.value },
    { key: "email", label: $content.email.value },
  ]}
/>
