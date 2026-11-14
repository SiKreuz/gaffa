<script lang="ts">
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import { Eye, EyeOff } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { maskWebhookUrl } from "../webhookUrl";

  let { url }: { url: string } = $props();

  let revealed = $state(false);

  const content = useIntlayer("WebhookFact");
</script>

<div class="sm:col-span-3">
  <dt class="text-xs text-muted">{$content.webhook}</dt>
  <dd class="mt-0.5 flex min-w-0 items-center gap-2 text-sm">
    <code class="min-w-0 truncate">{revealed ? url : maskWebhookUrl(url)}</code>
    <IconButton
      label={revealed ? $content.hideWebhook : $content.showWebhook}
      aria-pressed={revealed}
      onclick={() => (revealed = !revealed)}
    >
      {#if revealed}
        <EyeOff />
      {:else}
        <Eye />
      {/if}
    </IconButton>
  </dd>
</div>
