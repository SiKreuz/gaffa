<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { MessageCircle } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { GigStatus } from "#lib/enums.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { requestStatus } from "../request";

  let {
    gigStatus,
    requestAnnouncedAt,
    connected,
    requestPing,
    error,
  }: {
    gigStatus: GigStatus;
    requestAnnouncedAt: Date | null;
    connected: boolean;
    requestPing: boolean;
    error: string | undefined;
  } = $props();

  const status = $derived(
    requestStatus({ status: gigStatus, requestAnnouncedAt }, { connected, requestPing }),
  );

  let sendState = $state<"idle" | "sending" | "sent" | "failed">("idle");

  const content = useIntlayer("DiscordRequestStatus");
  const format = useFormat();
</script>

{#if status}
  <form
    method="POST"
    action="?/announceRequest"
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
      {#if status.kind === "unsent"}
        {$content.unsent}
      {:else}
        {$content.posted({ date: format.date(status.on) })}
      {/if}
    </span>
    {#if status.kind === "unsent" && allowed("edit")}
      <Button type="submit" variant="subtle" size="xs" loading={sendState === "sending"}>
        {$content.sendNow}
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
{/if}
