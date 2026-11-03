<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { card } from "./card.js";
  import type { CardVariants } from "./card.js";

  type Props = CardVariants &
    Omit<HTMLAttributes<HTMLElement>, "class" | "children"> & {
      as?: "div" | "section" | "article" | "ul" | "ol" | "li";
      class?: string;
      children: Snippet;
    };

  let { as = "div", padding, divided, class: className, children, ...attributes }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const classes = $derived(card({ padding, divided, class: className }));
</script>

<svelte:element this={as} {...rest} data-slot="card" class={classes}>
  {@render children()}
</svelte:element>
