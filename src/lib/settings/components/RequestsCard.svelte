<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { Inbox } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import type { Settings } from "../settings.types";

  let {
    settings,
    connected,
    admin,
    errors,
  }: {
    settings: Settings;
    connected: boolean;
    admin: boolean;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("RequestsCard");
  const format = useFormat();
  const hintId = $props.id();

  const withDiscord = $derived(admin && connected);
  const locked = $derived(!admin);
</script>

<SectionCard
  id="requests"
  title={$content.title.value}
  icon={Inbox}
  description={$content.description}
>
  <SectionForm action={withDiscord ? "?/requestsDiscord" : "?/requests"}>
    <Field label={$content.answerDays} hint={$content.answerDaysHint} error={errors.answerDays}>
      <Input
        name="answerDays"
        inputmode="numeric"
        value={format.number(settings.answerDays)}
        class="max-w-24"
      />
    </Field>
    {#if connected}
      <div class="flex flex-col gap-1.5">
        <Checkbox
          name="discordRequestPing"
          label={$content.requestPingLabel}
          checked={settings.discordRequestPing}
          disabled={locked}
          aria-describedby="{hintId}-request"
        />
        <p id="{hintId}-request" class="pl-6.5 text-sm text-muted">{$content.requestPingHint}</p>
      </div>
      <div class="flex flex-col gap-1.5">
        <Checkbox
          name="discordAnswerReminder"
          label={$content.answerReminderLabel}
          checked={settings.discordAnswerReminder}
          disabled={locked}
          aria-describedby="{hintId}-answer"
        />
        <p id="{hintId}-answer" class="pl-6.5 text-sm text-muted">{$content.answerReminderHint}</p>
      </div>
      <Field
        label={$content.answerReminderDaysLabel}
        hint={$content.answerReminderDaysHint({ time: settings.discordPostTime })}
        error={errors.discordAnswerReminderDays}
        class="pl-6.5"
      >
        <Input
          name="discordAnswerReminderDays"
          inputmode="numeric"
          value={String(settings.discordAnswerReminderDays)}
          disabled={locked}
          class="max-w-24"
        />
      </Field>
    {:else}
      <p class="text-sm text-muted">{admin ? $content.connectHint : $content.askAdmin}</p>
    {/if}
  </SectionForm>
</SectionCard>
