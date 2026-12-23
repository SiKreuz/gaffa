<script lang="ts">
  import { X } from "@lucide/svelte";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import { badge } from "./badge.js";
  import type { BadgeVariants } from "./badge.js";

  type Props = BadgeVariants &
    Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
      class?: string;
      removeLabel?: string;
      onremove?: () => void;
      children: Snippet;
    };

  let {
    tone,
    variant,
    size,
    class: className,
    removeLabel,
    onremove,
    children,
    ...attributes
  }: Props = $props();

  const rest = $derived(textAttributes(attributes));
  const classes = $derived(badge({ tone, variant, size, class: className }));
</script>

<span {...rest} data-slot="badge" class={classes}>
  {@render children()}
  {#if onremove && removeLabel}
    <button
      type="button"
      class="cursor-pointer hover:text-danger"
      aria-label={String(removeLabel)}
      onclick={onremove}
    >
      <X />
    </button>
  {/if}
</span>
