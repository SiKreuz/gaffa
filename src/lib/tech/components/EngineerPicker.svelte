<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import { userIdSchema } from "#lib/ids.js";
  import type { UserId } from "#lib/ids.js";
  import type { QuickCreate } from "#lib/quickCreate.js";
  import type { Member } from "#lib/user/user.types.js";

  import { houseEngineer } from "../tech.schema";

  let {
    crew,
    value = null,
    name,
    quickCreate = quickCreateAt("?/createEngineer", userIdSchema),
  }: {
    crew: Member[];
    value?: UserId | typeof houseEngineer | null;
    name?: string;
    quickCreate?: QuickCreate<UserId>;
  } = $props();

  const content = useIntlayer("EngineerPicker");
  const entities = $derived([{ id: houseEngineer, name: $content.houseEngineer.value }, ...crew]);
</script>

<EntityPicker
  {entities}
  {value}
  {name}
  clearable
  {quickCreate}
  placeholder={$content.placeholder}
  searchLabel={$content.search}
  emptyText={$content.empty}
  title={$content.title}
  createLabel={(query: string) => $content.createLabel({ query }).value}
  createTitle={$content.createTitle}
  createHint={$content.createHint}
/>
