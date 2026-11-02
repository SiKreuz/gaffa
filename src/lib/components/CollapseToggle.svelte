<script lang="ts">
  import { ChevronDown } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  let {
    title,
    controls,
    collapsed = $bindable(false),
  }: {
    title: string;
    controls: string;
    collapsed?: boolean;
  } = $props();

  const content = useIntlayer("CollapseToggle");
</script>

<button
  type="button"
  class="btn-icon"
  aria-expanded={!collapsed}
  aria-controls={controls}
  aria-label={collapsed
    ? $content.expandTitle({ title: String(title) })
    : $content.collapseTitle({ title: String(title) })}
  onclick={() => (collapsed = !collapsed)}
>
  <ChevronDown
    class={["size-4 transition-transform motion-reduce:transition-none", collapsed && "-rotate-90"]}
    aria-hidden="true"
  />
</button>
