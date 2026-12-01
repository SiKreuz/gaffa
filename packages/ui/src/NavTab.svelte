<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { navTab } from "./navTab.js";

  type Props = Omit<HTMLAnchorAttributes, "class" | "children"> & {
    href: string;
    active: boolean;
    class?: string;
    children: Snippet;
  };

  let { active, class: className, children, ...attributes }: Props = $props();

  const rest = $derived(textAttributes(attributes));
</script>

<a
  {...rest}
  aria-current={active ? "page" : undefined}
  data-slot="nav-tab"
  class={navTab({ class: className })}
>
  {@render children()}
</a>
