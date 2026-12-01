<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";

  import { columnList, getColumnList } from "./columnList.js";

  let {
    as = "div",
    class: className,
    children,
  }: { as?: "div" | "li" | "ul" | "section"; class?: ClassValue; children: Snippet } = $props();

  const styles = columnList({ from: getColumnList() ?? "none" });
</script>

<svelte:element this={as} data-slot="column-list-row" class={[styles.row(), className]}>
  {@render children()}
</svelte:element>
