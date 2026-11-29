<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import { actIdSchema } from "#lib/ids.js";
  import type { ActId } from "#lib/ids.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  type PickedAct = { id: ActId; name: string; city?: string };

  let {
    acts,
    value = $bindable(null),
    name,
    label,
    clearable = false,
    quickCreate = (fields) =>
      quickCreateAt(`${resolve("/acts")}?/quickCreate`, actIdSchema)(fields),
    oncreated,
    onchange,
    class: className,
  }: {
    acts: PickedAct[];
    value?: ActId | null;
    name?: string;
    label?: string;
    clearable?: boolean;
    quickCreate?: QuickCreate<ActId>;
    oncreated?: (created: Created<ActId>) => void;
    onchange?: (value: ActId | null) => void;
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
