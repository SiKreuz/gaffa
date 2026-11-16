<script lang="ts">
  import { avatar } from "./avatar.js";
  import type { AvatarVariants } from "./avatar.js";

  let {
    src,
    initials,
    tone,
    size,
    ringed,
    class: className,
  }: AvatarVariants & { src: string | null; initials: string; class?: string } = $props();

  let failed = $state<string | null>(null);
</script>

<span
  data-slot="avatar"
  aria-hidden="true"
  class={avatar({ tone, size, ringed, class: className })}
>
  {#if src && src !== failed}
    <img {src} alt="" class="size-full object-cover" onerror={() => (failed = src)} />
  {:else}
    {initials}
  {/if}
</span>
