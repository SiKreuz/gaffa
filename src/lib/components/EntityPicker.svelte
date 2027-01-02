<script lang="ts" generics="Id extends string">
  import type { ComboboxCreate } from "@gaffa/ui/combobox.js";
  import Combobox from "@gaffa/ui/Combobox.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { withCreated } from "#lib/quickCreate.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  import QuickCreateForm from "./QuickCreateForm.svelte";
  import type { QuickCreateField } from "./QuickCreateForm.svelte";

  type Entity = { id: Id; name: string; city?: string; detail?: string };

  let {
    entities,
    exclude = [],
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
    exclude?: readonly Id[];
    value?: Id | null;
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
    quickCreate: QuickCreate<Id>;
    oncreated?: (created: Created<Id>) => void;
    onchange?: (value: Id | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("EntityPicker");
  let created: Created<Id>[] = $state([]);
  const options = $derived(
    withCreated<Entity>(entities, created)
      .filter((entity) => !exclude.includes(entity.id))
      .map((entity) => ({
        value: entity.id,
        label: entity.name,
        detail: entity.detail ?? (entity.city === "" ? undefined : entity.city),
      })),
  );

  function added(entity: Created<Id>) {
    created.push(entity);
    oncreated?.(entity);
  }
</script>

{#snippet createStep(step: ComboboxCreate<Id>)}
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
