<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { Copy } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { todayIso } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Connection } from "../oauth.types";

  let { connections, mcpUrl }: { connections: Connection[]; mcpUrl: string } = $props();

  const content = useIntlayer("Connections");
  const format = useFormat();

  let copyStatus = $state<"copied" | "copyFailed">();
  let input = $state<HTMLInputElement>();

  async function copy() {
    try {
      await navigator.clipboard.writeText(mcpUrl);
      copyStatus = "copied";
    } catch {
      input?.select();
      copyStatus = "copyFailed";
    }
  }

  const day = (date: Date) => format.date(todayIso(date));

  const addCommand = $derived(`claude mcp add --transport http gaffa ${mcpUrl}`);
</script>

<Card as="section" padding="md" class="flex flex-col gap-4">
  <div class="flex flex-col gap-1">
    <h2 class="font-semibold">{$content.connectTitle}</h2>
    <p class="text-sm text-muted">{$content.connectText}</p>
  </div>
  <Field label={$content.serverUrl}>
    <div class="flex gap-2">
      <Input
        bind:ref={input}
        class="min-w-0 font-mono text-xs"
        readonly
        value={mcpUrl}
        onfocus={() => input?.select()}
      />
      <Button variant="primary" onclick={copy}><Copy /> {$content.copy}</Button>
    </div>
  </Field>
  <p role="status" class="text-sm text-muted empty:hidden">
    {#if copyStatus}{$content[copyStatus]}{/if}
  </p>
  <div class="flex flex-col gap-1 text-sm">
    <h3 class="font-medium">{$content.claudeApp}</h3>
    <p class="text-muted">{$content.claudeAppSteps}</p>
  </div>
  <Field label={$content.claudeCode}>
    <Input class="font-mono text-xs" readonly value={addCommand} />
  </Field>
</Card>

<section class="flex flex-col gap-2" aria-labelledby="connected-apps">
  <h2 id="connected-apps" class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
    {$content.connectedTitle}
  </h2>
  {#if connections.length === 0}
    <p class="px-1 text-sm text-muted">{$content.none}</p>
  {:else}
    <Card as="ul" divided class="px-3">
      {#each connections as connection (connection.id)}
        <li class="flex items-center gap-3 py-3">
          <div class="flex min-w-0 flex-1 flex-col">
            <h3 class="truncate font-medium">{connection.clientName || $content.unnamedApp}</h3>
            <p class="text-sm text-muted">
              {$content.since({ date: day(connection.createdAt) }).value} ·
              {connection.lastUsedAt === null
                ? $content.neverUsed
                : $content.lastUsed({ date: day(connection.lastUsedAt) }).value}
            </p>
          </div>
          <form method="POST" action="?/disconnect" {@attach enhance()}>
            <input type="hidden" name="id" value={connection.id} />
            <ConfirmButton
              label={$content.disconnect.value}
              message={$content.disconnectConfirm.value}
            />
          </form>
        </li>
      {/each}
    </Card>
  {/if}
</section>
