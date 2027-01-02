<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import MetaItem from "@gaffa/ui/MetaItem.svelte";
  import MetaLine from "@gaffa/ui/MetaLine.svelte";
  import { RotateCcw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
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
    <MetaLine>
      <MetaItem class="font-semibold">{$content.status[status]}</MetaItem>
      {#if outcome}
        <MetaItem>{$content.outcome[asked][outcome]}</MetaItem>
      {/if}
      <MetaItem>{closedOn}</MetaItem>
    </MetaLine>
    {#if closure && closure.reason !== ""}
      <p class="text-muted">{$content.reason({ reason: closure.reason })}</p>
    {/if}
  </div>
  {#if allowed("edit")}
    <form
      method="POST"
      action="?/reopen"
      {@attach enhance(statusChange((busy) => (pending = busy)))}
    >
      <Button type="submit" size="md" disabled={pending} aria-busy={pending}>
        <RotateCcw />{$content.reopen}
      </Button>
    </form>
  {/if}
</div>
