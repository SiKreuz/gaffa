<script lang="ts">
  import { LoaderCircle } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { button } from "./button.js";
  import type { ButtonVariants } from "./button.js";

  type Props = ButtonVariants &
    Omit<HTMLButtonAttributes & HTMLAnchorAttributes, "class" | "children"> & {
      children: Snippet;
      class?: string;
      external?: boolean;
      loading?: boolean;
    };

  let {
    variant,
    tone,
    size,
    class: className,
    href,
    external = false,
    type = "button",
    loading = false,
    disabled,
    children,
    ...attributes
  }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const classes = $derived(button({ variant, tone, size, class: className }));
  const linkTarget = $derived(
    external ? { target: "_blank", rel: "external noopener noreferrer" } : {},
  );
</script>

{#if href === undefined || href === null}
  <button
    {...rest}
    {type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    data-slot="button"
    class={classes}
  >
    {#if loading}
      <LoaderCircle class="animate-spin motion-reduce:animate-none" />
    {/if}
    {@render children()}
  </button>
{:else}
  <a {...rest} {...linkTarget} {href} data-slot="button" class={classes}>
    {@render children()}
  </a>
{/if}
