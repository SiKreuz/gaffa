<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import type { QuickCreate } from "#lib/quickCreate.js";

  type PickedTour = { id: string; name: string };

  let {
    tours,
    value = $bindable(null),
    name,
    quickCreate = (fields) => quickCreateAt(`${resolve("/tours")}?/quickCreate`)(fields),
  }: {
    tours: PickedTour[];
    value?: string | null;
    name?: string;
    quickCreate?: QuickCreate;
  } = $props();

  const content = useIntlayer("TourPicker");
</script>

<EntityPicker
  entities={tours}
  bind:value
  {name}
  {quickCreate}
  clearable
  placeholder={$content.placeholder}
  searchLabel={$content.search}
  emptyText={$content.empty}
  title={$content.title}
  createLabel={(query: string) => $content.createLabel({ query }).value}
  createTitle={$content.createTitle}
/>
