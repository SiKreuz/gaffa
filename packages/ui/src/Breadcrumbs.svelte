<script lang="ts">
  import Link from "./Link.svelte";

  let {
    label,
    items,
    current,
    class: className,
  }: {
    label: string;
    items: { label: string; href: string }[];
    current: string;
    class?: string;
  } = $props();
</script>

<nav aria-label={String(label)} data-slot="breadcrumbs" class={["text-sm text-muted", className]}>
  <ol class="flex items-center gap-2">
    {#each items as item (item.href)}
      <li><Link href={item.href} variant="quiet">{item.label}</Link></li>
      <li aria-hidden="true">/</li>
    {/each}
    <li aria-current="page" class="truncate font-medium text-text">{current}</li>
  </ol>
</nav>
