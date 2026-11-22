<script lang="ts">
  import type { DisplayStatus } from "#lib/enums.js";

  let { status }: { status: DisplayStatus } = $props();

  const dots: Record<DisplayStatus, string> = {
    requested: "border-2 border-status-option",
    pending: "bg-status-option",
    confirmed: "bg-status-confirmed",
    played: "border-2 border-status-confirmed",
    settled: "bg-status-settled",
    declined: "bg-status-neutral",
    cancelled: "bg-status-cancelled",
  };
</script>

<span class={["size-2 shrink-0 rounded-full", dots[status]]} aria-hidden="true"></span>
