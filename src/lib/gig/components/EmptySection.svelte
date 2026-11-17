<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  let {
    id,
    title,
    onadd,
    editable = allowed("edit"),
  }: { id: string; title: string; onadd: () => void; editable?: boolean } = $props();

  const content = useIntlayer("EmptySection");
</script>

<div
  {id}
  class="flex scroll-mt-24 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-dashed border-border px-5 py-3 text-sm text-muted"
>
  <span class="flex-1">
    <h3 class="inline font-medium text-text">{title}</h3>
    <span aria-hidden="true">·</span>
    <span>{$content.empty}</span>
  </span>
  {#if editable}
    <Button size="sm" variant="subtle" aria-label={$content.addTitle({ title })} onclick={onadd}>
      <Plus />
      {$content.add}
    </Button>
  {/if}
</div>
