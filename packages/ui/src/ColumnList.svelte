<script lang="ts">
  import type { Snippet } from "svelte";

  import { columnList, columnTemplate, setColumnList } from "./columnList.js";
  import type { ColumnListFrom, ColumnSize } from "./columnList.js";

  let {
    columns,
    from = "lg",
    label,
    class: className,
    header,
    children,
  }: {
    columns: ColumnSize[];
    from?: ColumnListFrom;
    label?: string;
    class?: string;
    header?: Snippet;
    children: Snippet;
  } = $props();

  setColumnList(() => from);

  const styles = $derived(columnList({ from }));
</script>

<div
  data-slot="column-list"
  class={styles.root({ class: className })}
  style:--columns={columnTemplate(columns)}
>
  {@render header?.()}
  <ul aria-label={label === undefined ? undefined : String(label)} class={styles.list()}>
    {@render children()}
  </ul>
</div>
