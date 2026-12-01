<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";

  import { columnList, getColumnList } from "./columnList.js";

  let { class: className, children }: { class?: ClassValue; children: Snippet } = $props();

  const styles = columnList({ from: getColumnList() ?? "none" });
</script>

<div data-slot="column-list-header" aria-hidden="true" class={[styles.header(), className]}>
  {@render children()}
</div>
