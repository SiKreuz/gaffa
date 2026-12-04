<script lang="ts" generics="T extends object">
  import Button from "@gaffa/ui/Button.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import { ArrowDown, ArrowUp, Plus, Trash2 } from "@lucide/svelte";
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  let {
    name,
    initial,
    blank,
    row,
    addLabel,
    alsoAdd,
    emptyText,
    footer,
    reorderable = true,
  }: {
    name: string;
    initial: T[];
    blank: () => T;
    row: Snippet<[T, number, T[]]>;
    addLabel: string;
    alsoAdd?: { label: string; blank: () => T };
    emptyText?: string;
    footer?: Snippet<[T[]]>;
    reorderable?: boolean;
  } = $props();

  const rows = $state(untrack(() => initial.map((item) => ({ ...item }))));

  export function isEmpty(): boolean {
    return rows.length === 0;
  }

  export function replace(items: readonly T[]) {
    rows.splice(0, rows.length, ...items.map((item) => ({ ...item })));
  }

  function move(index: number, offset: number) {
    const target = index + offset;
    const current = rows[index];
    const other = rows[target];
    if (current === undefined || other === undefined) {
      return;
    }
    rows[index] = other;
    rows[target] = current;
  }

  const content = useIntlayer("ListEditor");
</script>

<input type="hidden" {name} value={JSON.stringify(rows)} />

<div class="flex flex-col gap-2">
  {#each rows as item, index (item)}
    <div class="flex items-start gap-1 rounded-lg border border-border bg-bg p-2 sm:gap-2">
      <div class="min-w-0 flex-1">{@render row(item, index, rows)}</div>
      <div class="flex shrink-0 flex-col sm:flex-row">
        {#if reorderable}
          <IconButton
            onclick={() => move(index, -1)}
            label={$content.moveUp}
            disabled={index === 0}
          >
            <ArrowUp />
          </IconButton>
          <IconButton
            onclick={() => move(index, 1)}
            label={$content.moveDown}
            disabled={index === rows.length - 1}
          >
            <ArrowDown />
          </IconButton>
        {/if}
        <IconButton tone="danger" onclick={() => rows.splice(index, 1)} label={$content.remove}>
          <Trash2 class="size-4" />
        </IconButton>
      </div>
    </div>
  {:else}
    {#if emptyText}
      <p
        class="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted"
      >
        {emptyText}
      </p>
    {/if}
  {/each}
  <div class="flex flex-wrap gap-2">
    <Button size="md" onclick={() => rows.push(blank())}>
      <Plus />
      {addLabel}
    </Button>
    {#if alsoAdd}
      <Button size="md" onclick={() => rows.push(alsoAdd.blank())}>
        <Plus />
        {alsoAdd.label}
      </Button>
    {/if}
  </div>
  {@render footer?.(rows)}
</div>
