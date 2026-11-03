<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    tone,
    live = true,
    id,
    class: className,
    children,
  }: {
    tone: "danger" | "success";
    live?: boolean;
    id?: string;
    class?: string;
    children: Snippet;
  } = $props();

  const roles = { danger: "alert", success: "status" } as const;
  const role = $derived(live ? roles[tone] : undefined);
</script>

<span
  {id}
  {role}
  data-slot="message"
  class={[
    "inline-flex items-center gap-1 text-sm [&_svg]:size-4 [&_svg]:shrink-0",
    tone === "danger" ? "text-danger" : "text-success",
    className,
  ]}
>
  {@render children()}
</span>
