<script lang="ts">
  import type { Component, Snippet } from "svelte";

  import { headingLevel } from "./headingLevel.js";
  import IconTile from "./IconTile.svelte";

  let {
    title,
    description,
    icon: Icon,
    divider = true,
    class: className,
    actions,
  }: {
    title: string;
    description?: string;
    icon?: Component;
    divider?: boolean;
    class?: string;
    actions?: Snippet;
  } = $props();

  const level = headingLevel();
</script>

<div
  data-slot="card-header"
  data-divider={divider ? undefined : "false"}
  class={[
    "flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6",
    divider && "border-b border-border",
    className,
  ]}
>
  {#if Icon}
    <IconTile><Icon /></IconTile>
  {/if}
  <div class="min-w-[min(100%,10rem)] flex-1">
    <svelte:element this={`h${level}`} class="font-semibold tracking-tight">{title}</svelte:element>
    {#if description}
      <p class="text-xs text-muted">{description}</p>
    {/if}
  </div>
  {@render actions?.()}
</div>
