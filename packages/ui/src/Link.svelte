<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { isSafeHref } from "./href.js";
  import { link } from "./link.js";
  import type { LinkVariants } from "./link.js";

  type Props = LinkVariants &
    Omit<HTMLAnchorAttributes, "class" | "children"> & {
      href: string;
      external?: boolean;
      class?: string;
      children: Snippet;
    };

  let {
    variant,
    muted,
    external = false,
    class: className,
    children,
    ...attributes
  }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const linkTarget = $derived(
    external ? { target: "_blank", rel: "external noopener noreferrer" } : {},
  );
</script>

{#if isSafeHref(rest.href)}
  <a {...rest} {...linkTarget} data-slot="link" class={link({ variant, muted, class: className })}>
    {@render children()}
  </a>
{:else}
  {@render children()}
{/if}
