<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gaffa/ui/Button.svelte";
  import { RotateCcw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { RequestOutcome, RequestTarget } from "#lib/enums.js";
  import { todayIso } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { GigClosure } from "../gig.types";
  import { statusChange } from "./statusChange";

  let {
    status,
    closure,
    outcome = null,
    asked = "venue",
  }: {
    status: "declined" | "cancelled";
    closure: GigClosure | null;
    outcome?: RequestOutcome | null;
    asked?: RequestTarget;
  } = $props();

  const content = useIntlayer("ClosedBanner");

  let pending = $state(false);
  const format = useFormat();

  const closedOn = $derived.by(() => {
    if (closure === null) {
      return "";
    }
    const date = format.date(todayIso(closure.at));
    return closure.by === null ? $content.on({ date }) : $content.onBy({ date, name: closure.by });
  });
</script>

<div
  class={[
    "flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4",
    status === "cancelled" ? "bg-danger-soft" : "bg-surface-2",
  ]}
>
  <div class="flex flex-col gap-0.5 text-sm">
    <p>
      <strong class="font-semibold">{$content.status[status]}</strong>
      {#if outcome}
        <span aria-hidden="true">·</span>
        <span>{$content.outcome[asked][outcome]}</span>
      {/if}
      {closedOn}
    </p>
    {#if closure && closure.reason !== ""}
      <p class="text-muted">{$content.reason({ reason: closure.reason })}</p>
    {/if}
  </div>
  {#if allowed("edit")}
    <form method="POST" action="?/reopen" use:enhance={statusChange((busy) => (pending = busy))}>
      <Button type="submit" size="md" disabled={pending} aria-busy={pending}>
        <RotateCcw />{$content.reopen}
      </Button>
    </form>
  {/if}
</div>
