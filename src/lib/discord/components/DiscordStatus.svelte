<script lang="ts">
  import { enhance } from "$app/forms";
  import { LoaderCircle, MessageCircle } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { ReminderStatus } from "../reminder";

  let { status, error }: { status: ReminderStatus; error: string | undefined } = $props();

  let sendState = $state<"idle" | "sending" | "sent" | "failed">("idle");

  const content = useIntlayer("DiscordStatus");
  const format = useFormat();
</script>

<form
  method="POST"
  action="?/announce"
  class="flex flex-wrap items-center gap-2 text-sm text-muted"
  use:enhance={() => {
    sendState = "sending";
    return async ({ result, update }) => {
      await update({ reset: false });
      sendState = result.type === "success" ? "sent" : "failed";
    };
  }}
>
  <MessageCircle class="size-4 shrink-0" aria-hidden="true" />
  <span>
    {#if status.kind === "planned"}
      {$content.planned({ date: format.date(status.on) })}
    {:else if status.kind === "due"}
      {status.today ? $content.dueToday : $content.dueTomorrow}
    {:else}
      {$content.reminded({ date: format.date(status.on) })}
    {/if}
  </span>
  {#if status.kind !== "planned" && allowed("edit")}
    <button
      type="submit"
      class="btn h-7 bg-surface-2 px-2.5 text-xs text-text hover:bg-border"
      disabled={sendState === "sending"}
    >
      {#if sendState === "sending"}
        <LoaderCircle class="size-3.5 animate-spin" aria-hidden="true" />
      {/if}
      {status.kind === "sent" ? $content.resend : $content.sendNow}
    </button>
  {/if}
  <span role="status">
    {#if sendState === "sent"}
      <span class="text-success">{$content.sent}</span>
    {:else if sendState === "failed"}
      <span class="text-danger">{error ?? $content.failed}</span>
    {/if}
  </span>
</form>
