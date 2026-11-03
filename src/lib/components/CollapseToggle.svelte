<script lang="ts">
  import IconButton from "@gigorga/ui/IconButton.svelte";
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

<IconButton
  aria-expanded={!collapsed}
  aria-controls={controls}
  label={collapsed
    ? $content.expandTitle({ title: String(title) })
    : $content.collapseTitle({ title: String(title) })}
  onclick={() => (collapsed = !collapsed)}
>
  <ChevronDown
    class={["transition-transform motion-reduce:transition-none", collapsed && "-rotate-90"]}
  />
</IconButton>
