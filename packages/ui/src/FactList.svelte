<script lang="ts">
  import type { Snippet } from "svelte";

  const grids = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
  } as const;

  let {
    columns = 3,
    class: className,
    children,
  }: { columns?: keyof typeof grids; class?: string; children: Snippet } = $props();
</script>

<dl data-slot="fact-list" class={["grid gap-x-6 gap-y-3", grids[columns], className]}>
  {@render children()}
</dl>
