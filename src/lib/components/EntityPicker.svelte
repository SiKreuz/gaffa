<script lang="ts">
  import type { ComboboxCreate } from "@gaffa/ui/combobox.js";
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { withCreated } from "#lib/quickCreate.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  import QuickCreateForm from "./QuickCreateForm.svelte";
  import type { QuickCreateField } from "./QuickCreateForm.svelte";

  type Entity = { id: string; name: string; city?: string };

  let {
    entities,
    value = $bindable(null),
    name,
    label,
    placeholder,
    searchLabel,
    emptyText,
    title,
    createLabel,
    createTitle,
    createHint,
    fields = [],
    clearable = false,
    quickCreate,
    oncreated,
    onchange,
    class: className,
  }: {
    entities: Entity[];
    value?: string | null;
    name?: string;
    label?: string;
    placeholder: string;
    searchLabel: string;
    emptyText: string;
    title: string;
    createLabel: (query: string) => string;
    createTitle: string;
    createHint?: string;
    fields?: QuickCreateField[];
    clearable?: boolean;
    quickCreate: QuickCreate;
    oncreated?: (created: Created) => void;
    onchange?: (value: string | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("EntityPicker");
  let created: Created[] = $state([]);
  const options = $derived(
    withCreated<Entity>(entities, created).map((entity) => ({
      value: entity.id,
      label: entity.name,
      detail: entity.city === "" ? undefined : entity.city,
    })),
  );

  function added(entity: Created) {
    created.push(entity);
    oncreated?.(entity);
  }
</script>

{#snippet createStep(step: ComboboxCreate<string>)}
  <QuickCreateForm
    {step}
    title={createTitle}
    hint={createHint}
    {fields}
    {quickCreate}
    oncreated={added}
  />
{/snippet}

<Combobox
  {options}
  bind:value
  {name}
  {label}
  {placeholder}
  {searchLabel}
  {emptyText}
  {title}
  closeLabel={$content.close}
  clearLabel={clearable ? $content.clear : undefined}
  {createLabel}
  create={createStep}
  {onchange}
  class={className}
/>
