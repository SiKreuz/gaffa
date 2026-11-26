<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  type PickedAct = { id: string; name: string; city?: string };

  let {
    acts,
    value = $bindable(null),
    name,
    label,
    clearable = false,
    quickCreate = (fields) => quickCreateAt(`${resolve("/acts")}?/quickCreate`)(fields),
    oncreated,
    onchange,
    class: className,
  }: {
    acts: PickedAct[];
    value?: string | null;
    name?: string;
    label?: string;
    clearable?: boolean;
    quickCreate?: QuickCreate;
    oncreated?: (created: Created) => void;
    onchange?: (value: string | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("ActPicker");
</script>

<EntityPicker
  entities={acts}
  bind:value
  {name}
  {label}
  {clearable}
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
    { key: "city", label: $content.city.value },
    { key: "link", label: $content.link.value, inputmode: "url", placeholder: "https://" },
  ]}
/>
