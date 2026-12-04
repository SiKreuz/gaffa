<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { iconButton } from "./iconButton.js";
  import type { IconButtonVariants } from "./iconButton.js";

  type Props = IconButtonVariants &
    Omit<HTMLButtonAttributes & HTMLAnchorAttributes, "class" | "children" | "aria-label"> & {
      label: string;
      children: Snippet;
      class?: string;
      external?: boolean;
    };

  let {
    label,
    tone,
    size,
    grab,
    class: className,
    href,
    external = false,
    type = "button",
    children,
    ...attributes
  }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const classes = $derived(iconButton({ tone, size, grab, class: className }));
  const linkTarget = $derived(
    external ? { target: "_blank", rel: "external noopener noreferrer" } : {},
  );
</script>

{#if href === undefined || href === null}
  <button {...rest} {type} aria-label={String(label)} data-slot="icon-button" class={classes}>
    {@render children()}
  </button>
{:else}
  <a
    {...rest}
    {...linkTarget}
    {href}
    aria-label={String(label)}
    data-slot="icon-button"
    class={classes}
  >
    {@render children()}
  </a>
{/if}
