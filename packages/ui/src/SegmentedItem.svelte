<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { getSegmented, segmented } from "./segmented.js";

  type Props = Omit<HTMLButtonAttributes & HTMLAnchorAttributes, "class" | "children"> & {
    active: boolean;
    class?: string;
    children: Snippet;
  };

  let {
    active,
    href,
    type = "button",
    class: className,
    children,
    ...attributes
  }: Props = $props();

  const variants = getSegmented();
  const rest = $derived(textAttributes(attributes));
  const { item } = $derived(segmented(variants()));
</script>

{#if href === undefined || href === null}
  <button
    {...rest}
    {type}
    aria-pressed={active}
    data-slot="segmented-item"
    class={item({ class: className })}
  >
    {@render children()}
  </button>
{:else}
  <a
    {...rest}
    {href}
    aria-current={active ? "page" : undefined}
    data-slot="segmented-item"
    class={item({ class: className })}
  >
    {@render children()}
  </a>
{/if}
