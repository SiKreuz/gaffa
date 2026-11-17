<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    tone,
    live = true,
    id,
    class: className,
    children,
  }: {
    tone: "danger" | "success" | "warning";
    live?: boolean;
    id?: string;
    class?: string;
    children: Snippet;
  } = $props();

  const roles = { danger: "alert", success: "status", warning: "status" } as const;
  const colors = {
    danger: "text-danger",
    success: "text-success",
    warning: "text-warning",
  } as const;
  const role = $derived(live ? roles[tone] : undefined);
</script>

<span
  {id}
  {role}
  data-slot="message"
  class={[
    "inline-flex items-center gap-1 text-sm [&_svg]:size-4 [&_svg]:shrink-0",
    colors[tone],
    className,
  ]}
>
  {@render children()}
</span>
