<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { MessageCircle } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { ReminderStatus } from "../reminder";

  let { status, time, error }: { status: ReminderStatus; time: string; error: string | undefined } =
    $props();

  let sendState = $state<"idle" | "sending" | "sent" | "failed">("idle");

  const sendable = $derived(status.kind === "sent" ? !status.past : status.kind !== "planned");

  const content = useIntlayer("DiscordStatus");
  const format = useFormat();
</script>

<form
  method="POST"
  action="?/announce"
  class="flex flex-wrap items-center gap-2 text-sm text-muted"
  {@attach enhance(
    () => {
      sendState = "sending";
      return async ({ result, update }) => {
        await update({ reset: false });
        sendState = result.type === "success" ? "sent" : "failed";
      };
    },
    { onfailure: null },
  )}
>
  <MessageCircle class="size-4 shrink-0" aria-hidden="true" />
  <span>
    {#if status.kind === "planned"}
      {$content.planned({ date: format.date(status.on), time })}
    {:else if status.kind === "due"}
      {status.today ? $content.dueToday({ time }) : $content.dueTomorrow({ time })}
    {:else if status.kind === "missed"}
      {$content.missed}
    {:else}
      {$content.reminded({ date: format.date(status.on) })}
    {/if}
  </span>
  {#if sendable && allowed("edit")}
    <Button type="submit" variant="subtle" size="xs" loading={sendState === "sending"}>
      {status.kind === "sent" ? $content.resend : $content.sendNow}
    </Button>
  {/if}
  <span role="status">
    {#if sendState === "sent"}
      <Message tone="success" live={false}>{$content.sent}</Message>
    {:else if sendState === "failed"}
      <Message tone="danger" live={false}>{error ?? $content.failed}</Message>
    {/if}
  </span>
</form>
