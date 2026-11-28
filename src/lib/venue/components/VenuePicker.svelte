<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import type { AddressSearch } from "#lib/address/addressSearch.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  type PickedVenue = { id: string; name: string; city: string };

  let {
    venues,
    value = $bindable(null),
    name,
    label,
    clearable = false,
    quickCreate = (fields) => quickCreateAt(`${resolve("/venues")}?/quickCreate`)(fields),
    addressSearch,
    oncreated,
    onchange,
  }: {
    venues: PickedVenue[];
    value?: string | null;
    name?: string;
    label?: string;
    clearable?: boolean;
    quickCreate?: QuickCreate;
    addressSearch?: AddressSearch;
    oncreated?: (created: Created) => void;
    onchange?: (value: string | null) => void;
  } = $props();

  const content = useIntlayer("VenuePicker");
</script>

<EntityPicker
  entities={venues}
  bind:value
  {name}
  {label}
  {clearable}
  {quickCreate}
  {oncreated}
  {onchange}
  placeholder={$content.placeholder}
  searchLabel={$content.search}
  emptyText={$content.empty}
  title={$content.title}
  createLabel={(query: string) => $content.createLabel({ query }).value}
  createTitle={$content.createTitle}
  createHint={$content.createHint}
  fields={[
    { key: "address", label: $content.address.value, kind: "address", search: addressSearch },
  ]}
/>
