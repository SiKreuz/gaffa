<script lang="ts">
  import { enhance } from "$app/forms";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { MessageCircle, Pencil, Send } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { localeNames } from "#lib/i18n/locale.js";
  import type { Settings } from "#lib/settings/settings.types.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { enabledNotices } from "../notices";
  import WebhookFact from "./WebhookFact.svelte";

  let {
    configured,
    settings,
    webhookUrl,
    errors,
    testError,
    editing = $bindable(false),
  }: {
    configured: boolean;
    settings: Settings;
    webhookUrl: string | null;
    errors: Record<string, string>;
    testError: string | undefined;
    editing?: boolean;
  } = $props();

  let testState = $state<"idle" | "sending" | "sent" | "failed">("idle");

  const admin = $derived(webhookUrl !== null);
  const notices = $derived(enabledNotices(settings));
  const hintId = $props.id();

  const content = useIntlayer("DiscordCard");

  const noticeSwitches = $derived([
    {
      name: "discordNoticeConfirmed",
      label: $content.noticeConfirmedLabel,
      hint: $content.noticeConfirmedHint,
    },
    {
      name: "discordNoticeDeclined",
      label: $content.noticeDeclinedLabel,
      hint: $content.noticeDeclinedHint,
    },
    {
      name: "discordNoticeCancelled",
      label: $content.noticeCancelledLabel,
      hint: $content.noticeCancelledHint,
    },
  ] as const);
</script>

{#snippet settingsForm()}
  <SectionForm
    action={admin ? "?/discordWebhook" : "?/discord"}
    onsaved={configured ? () => (editing = false) : undefined}
    oncancel={configured ? () => (editing = false) : undefined}
  >
    {#if admin}
      <Field
        label={$content.webhookLabel}
        hint={$content.webhookHint}
        error={errors.discordWebhookUrl}
      >
        <Input
          name="discordWebhookUrl"
          type="url"
          autocomplete="off"
          spellcheck="false"
          value={webhookUrl}
          placeholder={$content.webhookPlaceholder}
        />
      </Field>
    {/if}
    <div class="grid gap-4 sm:grid-cols-2">
      <Field label={$content.localeLabel} hint={$content.localeHint} error={errors.discordLocale}>
        <Select name="discordLocale" options={localeNames} value={settings.discordLocale} />
      </Field>
    </div>
    {#if admin}
      <fieldset class="flex flex-col gap-4 border-t pt-5">
        <Label as="legend" class="float-left w-full">{$content.gigReminderGroup}</Label>
        <div class="grid gap-4 sm:grid-cols-2">
          <Field
            label={$content.reminderDaysLabel}
            hint={$content.reminderDaysHint}
            error={errors.discordReminderDays}
          >
            <Input
              name="discordReminderDays"
              inputmode="numeric"
              value={String(settings.discordReminderDays)}
              class="max-w-24"
              required
            />
          </Field>
          <Field
            label={$content.postTimeLabel}
            hint={$content.postTimeHint}
            error={errors.discordPostTime}
          >
            <Input
              name="discordPostTime"
              type="time"
              value={settings.discordPostTime}
              class="max-w-32"
              required
            />
          </Field>
        </div>
      </fieldset>
      <fieldset class="flex flex-col gap-4 border-t pt-5">
        <Label as="legend" class="float-left w-full">{$content.noticesGroup}</Label>
        {#each noticeSwitches as notice (notice.name)}
          <div class="flex flex-col gap-1.5">
            <Checkbox
              name={notice.name}
              label={notice.label}
              checked={settings[notice.name]}
              aria-describedby="{hintId}-{notice.name}"
            />
            <p id="{hintId}-{notice.name}" class="pl-6.5 text-sm text-muted">{notice.hint}</p>
          </div>
        {/each}
      </fieldset>
    {/if}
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
      <Badge tone="success">{$content.connected}</Badge>
    {:else}
      <Badge tone="warning">{$content.notConfigured}</Badge>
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
      <FactList>
        <Fact label={$content.reminder}>
          {settings.discordReminderDays === 0
            ? $content.scheduleSameDay({ time: settings.discordPostTime })
            : $content.schedule({
                count: settings.discordReminderDays,
                time: settings.discordPostTime,
              })}
        </Fact>
        <Fact label={$content.for}>{$content.forConfirmed}</Fact>
        <Fact label={$content.language}>{localeNames[settings.discordLocale]}</Fact>
        <Fact label={$content.notices}>
          {notices.length === 0
            ? $content.requestsOff
            : notices.map((status) => $content.gigStatus[status].value).join(", ")}
        </Fact>
        {#if webhookUrl}
          <WebhookFact url={webhookUrl} />
        {/if}
      </FactList>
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
          <Button variant="subtle" onclick={() => (editing = true)}>
            <Pencil />
            {$content.edit}
          </Button>
          <Button type="submit" loading={testState === "sending"}>
            <Send />
            {$content.sendTest}
          </Button>
          <span role="status">
            {#if testState === "sent"}
              <Message tone="success" live={false}>{$content.testSent}</Message>
            {:else if testState === "failed"}
              <Message tone="danger" live={false}>{testError ?? $content.testFailed}</Message>
            {/if}
          </span>
        </form>
      {/if}
    </div>
  {/if}
</SectionCard>
