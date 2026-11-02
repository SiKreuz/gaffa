<script lang="ts">
  import { enhance } from "$app/forms";
  import { Eye, EyeOff, LoaderCircle, MessageCircle, Pencil, Send } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Fact from "#lib/components/Fact.svelte";
  import Field from "#lib/components/Field.svelte";
  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import Select from "#lib/components/Select.svelte";
  import { localeNames } from "#lib/i18n/locale.js";
  import type { Locale } from "#lib/i18n/locale.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { maskWebhookUrl } from "../webhookUrl";

  let {
    configured,
    discordLocale,
    webhookUrl,
    errors,
    testError,
    editing = $bindable(false),
  }: {
    configured: boolean;
    discordLocale: Locale;
    webhookUrl: string | null;
    errors: Record<string, string>;
    testError: string | undefined;
    editing?: boolean;
  } = $props();

  let testState = $state<"idle" | "sending" | "sent" | "failed">("idle");
  let revealed = $state(false);

  const admin = $derived(webhookUrl !== null);

  const content = useIntlayer("DiscordCard");
</script>

{#snippet settingsForm()}
  <SectionForm
    action={admin ? "?/discordWebhook" : "?/discord"}
    onsaved={configured ? () => (editing = false) : undefined}
    oncancel={configured ? () => (editing = false) : undefined}
  >
    {#if admin}
      <Field
        id="discordWebhookUrl"
        label={$content.webhookLabel}
        hint={$content.webhookHint}
        error={errors.discordWebhookUrl}
      >
        <input
          id="discordWebhookUrl"
          name="discordWebhookUrl"
          type="url"
          class="input"
          autocomplete="off"
          spellcheck="false"
          value={webhookUrl}
          placeholder={$content.webhookPlaceholder}
        />
      </Field>
    {/if}
    <Field
      id="discordLocale"
      label={$content.localeLabel}
      hint={$content.localeHint}
      error={errors.discordLocale}
    >
      <Select id="discordLocale" options={localeNames} value={discordLocale} />
    </Field>
  </SectionForm>
{/snippet}

<SectionCard
  id="discord"
  title={$content.title.value}
  icon={MessageCircle}
  description={$content.description}
>
  {#snippet actions()}
    {#if configured}
      <span class="chip bg-success-soft text-success">{$content.connected}</span>
    {:else}
      <span class="chip bg-warning-soft text-warning">{$content.notConfigured}</span>
    {/if}
  {/snippet}
  {#if !configured}
    {#if admin}
      <div class="flex flex-col gap-5">
        <p class="text-sm text-muted">{$content.setupHint}</p>
        {@render settingsForm()}
      </div>
    {:else}
      <p class="text-sm text-muted">{$content.askAdmin}</p>
    {/if}
  {:else if editing}
    {@render settingsForm()}
  {:else}
    <div class="flex flex-col gap-5">
      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        <Fact label={$content.reminder}>{$content.schedule}</Fact>
        <Fact label={$content.for}>{$content.forConfirmed}</Fact>
        <Fact label={$content.language}>{localeNames[discordLocale]}</Fact>
        {#if webhookUrl}
          <div class="sm:col-span-3">
            <dt class="text-xs text-muted">{$content.webhook}</dt>
            <dd class="mt-0.5 flex min-w-0 items-center gap-2 text-sm">
              <code class="min-w-0 truncate"
                >{revealed ? webhookUrl : maskWebhookUrl(webhookUrl)}</code
              >
              <button
                type="button"
                class="btn-icon"
                aria-label={revealed ? $content.hideWebhook : $content.showWebhook}
                aria-pressed={revealed}
                onclick={() => (revealed = !revealed)}
              >
                {#if revealed}
                  <EyeOff class="size-4" aria-hidden="true" />
                {:else}
                  <Eye class="size-4" aria-hidden="true" />
                {/if}
              </button>
            </dd>
          </div>
        {/if}
      </dl>
      {#if allowed("edit")}
        <form
          method="POST"
          action="?/discordTest"
          class="flex flex-wrap items-center gap-2"
          use:enhance={() => {
            testState = "sending";
            return async ({ result, update }) => {
              await update({ reset: false });
              testState = result.type === "success" ? "sent" : "failed";
            };
          }}
        >
          <button type="button" class="btn bg-surface-2 px-3" onclick={() => (editing = true)}>
            <Pencil class="size-4" aria-hidden="true" />
            {$content.edit}
          </button>
          <button type="submit" class="btn btn-ghost px-3" disabled={testState === "sending"}>
            {#if testState === "sending"}
              <LoaderCircle class="size-4 animate-spin" aria-hidden="true" />
            {:else}
              <Send class="size-4" aria-hidden="true" />
            {/if}
            {$content.sendTest}
          </button>
          <span role="status" class="text-sm">
            {#if testState === "sent"}
              <span class="text-success">{$content.testSent}</span>
            {:else if testState === "failed"}
              <span class="text-danger">{testError ?? $content.testFailed}</span>
            {/if}
          </span>
        </form>
      {/if}
    </div>
  {/if}
</SectionCard>
