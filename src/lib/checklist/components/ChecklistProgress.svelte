<script lang="ts">
  let { done, total, label }: { done: number; total: number; label: string } = $props();

  const percent = $derived(total === 0 ? 0 : Math.round((done / total) * 100));
</script>

<div
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={total}
  aria-valuenow={done}
  class="h-1.5 overflow-hidden rounded-full bg-surface-2"
>
  <div class="h-full rounded-full bg-accent" style:width="{percent}%"></div>
</div>
