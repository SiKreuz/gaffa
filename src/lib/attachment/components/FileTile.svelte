<script lang="ts">
  import { fileTile, fileTypeLabel } from "../attachment";

  let { name }: { name: string } = $props();

  const tile = $derived(fileTile(name));
</script>

<span
  aria-hidden="true"
  class={[
    "flex size-10 shrink-0 items-center justify-center rounded-lg text-[0.65rem] font-bold tracking-wide",
    tile === "pdf" && "bg-danger-soft text-danger",
    tile === "image" && "bg-accent-soft text-accent",
    tile === "document" && "bg-surface-2 text-muted",
  ]}
>
  {fileTypeLabel(name)}
</span>
