<script lang="ts">
  import { mark, markNote, markRoll } from "./mark.js";
  import type { MarkVariants } from "./mark.js";

  let {
    size,
    tile = false,
    class: className,
  }: MarkVariants & { tile?: boolean; class?: string } = $props();
</script>

<svg
  data-slot="mark"
  viewBox="0 0 32 32"
  aria-hidden="true"
  class={mark({ size, class: className })}
>
  {#if tile}
    <rect width="32" height="32" rx="8" class="fill-accent" />
  {/if}
  <g transform="translate(1 0)" class={tile ? "fill-accent-contrast" : "fill-current"}>
    <path fill-rule="evenodd" d={markRoll} />
    <path d={markNote} />
  </g>
</svg>
