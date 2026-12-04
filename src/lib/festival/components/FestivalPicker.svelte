<script lang="ts">
  import { resolve } from "$app/paths";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import { festivalIdSchema } from "#lib/ids.js";
  import type { FestivalId } from "#lib/ids.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";

  import { festivalLabel } from "../festival";
  import type { FestivalSummary } from "../festival.types";

  let {
    festivals,
    value = $bindable(null),
    name,
    label,
    clearable = false,
    quickCreate = (fields) =>
      quickCreateAt(`${resolve("/festivals")}?/quickCreate`, festivalIdSchema)(fields),
    oncreated,
    onchange,
    class: className,
  }: {
    festivals: FestivalSummary[];
    value?: FestivalId | null;
    name?: string;
    label?: string;
    clearable?: boolean;
    quickCreate?: QuickCreate<FestivalId>;
    oncreated?: (created: Created<FestivalId>) => void;
    onchange?: (value: FestivalId | null) => void;
    class?: string;
  } = $props();

  const content = useIntlayer("FestivalPicker");
  const format = useFormat();
  const entities = $derived(
    festivals.map((festival) => ({
      id: festival.id,
      name: festivalLabel(festival),
      city: [format.dayRange(festival.startDate, festival.endDate), festival.city]
        .filter(Boolean)
        .join(" · "),
    })),
  );
</script>

<EntityPicker
  {entities}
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
    { key: "startDate", label: $content.startDate.value, kind: "date" },
    { key: "endDate", label: $content.endDate.value, kind: "date" },
  ]}
/>
