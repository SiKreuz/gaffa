<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  type OptionalSection =
    | "contacts"
    | "setlist"
    | "lineup"
    | "hospitality"
    | "accommodation"
    | "files";

  let {
    sections,
    onadd,
  }: { sections: OptionalSection[]; onadd: (section: OptionalSection) => void } = $props();

  const content = useIntlayer("AddSectionChips");
</script>

{#if sections.length > 0 && allowed("edit")}
  <div class="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-4">
    <span class="mr-1 text-sm text-muted">{$content.add}:</span>
    {#each sections as section (section)}
      <Button size="sm" onclick={() => onadd(section)}>
        <Plus />
        {$content[section]}
      </Button>
    {/each}
  </div>
{/if}
