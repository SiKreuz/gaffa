<script lang="ts">
  import type { GigStatus } from "#lib/labels.js";

  let { status }: { status: GigStatus } = $props();

  const dots: Record<GigStatus, string> = {
    anfrage: "bg-status-neutral",
    option: "bg-status-option",
    bestaetigt: "bg-status-confirmed",
    vertrag: "bg-status-contract",
    gespielt: "border-2 border-status-neutral",
    abgesagt: "bg-status-cancelled",
  };
</script>

<span class={["size-2 shrink-0 rounded-full", dots[status]]} aria-hidden="true"></span>
