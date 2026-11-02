<script lang="ts">
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  type OptionalSection = "contacts" | "setlist" | "lineup" | "hospitality" | "accommodation";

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
      <button type="button" class="btn h-8 btn-ghost px-3" onclick={() => onadd(section)}>
        <Plus class="size-3.5" />
        {$content[section]}
      </button>
    {/each}
  </div>
{/if}
