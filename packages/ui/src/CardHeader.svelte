<script lang="ts">
  import type { Component, Snippet } from "svelte";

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
</script>

<div
  data-slot="card-header"
  data-divider={divider ? undefined : "false"}
  class={[
    "flex items-center gap-3 px-5 py-4 sm:px-6",
    divider && "border-b border-border",
    className,
  ]}
>
  {#if Icon}
    <IconTile><Icon /></IconTile>
  {/if}
  <div class="min-w-0 flex-1">
    <h2 class="font-semibold tracking-tight">{title}</h2>
    {#if description}
      <p class="text-xs text-muted">{description}</p>
    {/if}
  </div>
  {@render actions?.()}
</div>
