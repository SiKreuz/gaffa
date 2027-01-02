<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { RequestState } from "../status";
  import { statusChange } from "./statusChange";

  let {
    request,
    onmove,
  }: {
    request: Extract<RequestState, { kind: "overdue" } | { kind: "undecided" }>;
    onmove: () => void;
  } = $props();

  const content = useIntlayer("RequestBanner");
  const format = useFormat();

  let pending = $state(false);
</script>

<div
  class={[
    "flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 text-sm",
    request.kind === "overdue" ? "bg-warning-soft" : "bg-surface-2",
  ]}
>
  <p>
    {request.kind === "overdue"
      ? $content.overdue({ date: format.date(request.answerBy) })
      : $content.undecided}
  </p>
  {#if request.kind === "overdue" && allowed("edit")}
    <Button size="md" onclick={onmove}>{$content.moveDate}</Button>
  {:else if request.kind === "undecided" && allowed("edit")}
    <form
      method="POST"
      action="?/decline"
      {@attach enhance(statusChange((busy) => (pending = busy)))}
    >
      <Button type="submit" size="md" disabled={pending} aria-busy={pending}>
        {$content.fileAsDeclined}
      </Button>
    </form>
  {/if}
</div>
