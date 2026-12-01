<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    label,
    children,
    wide = false,
    muted = false,
  }: { label: string; children: Snippet; wide?: boolean; muted?: boolean } = $props();
</script>

<div data-slot="fact" class={["min-w-0", wide && "sm:col-span-2"]}>
  <dt class="text-xs text-muted">{label}</dt>
  <dd class={["mt-0.5 text-sm whitespace-pre-line", muted && "text-muted"]}>
    {@render children()}
  </dd>
</div>
