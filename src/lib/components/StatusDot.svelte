<script lang="ts">
  import type { GigStatus } from "#lib/labels.js";

  let { status }: { status: GigStatus } = $props();

  const dots: Record<GigStatus, string> = {
    inquiry: "bg-status-neutral",
    option: "bg-status-option",
    confirmed: "bg-status-confirmed",
    contracted: "bg-status-contract",
    played: "border-2 border-status-neutral",
    cancelled: "bg-status-cancelled",
  };
</script>

<span class={["size-2 shrink-0 rounded-full", dots[status]]} aria-hidden="true"></span>
