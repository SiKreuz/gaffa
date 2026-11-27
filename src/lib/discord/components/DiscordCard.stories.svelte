<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { localeNames } from "#lib/i18n/locale.js";
  import { buildSettings } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import DiscordCard from "./DiscordCard.svelte";

  const de = getIntlayer("DiscordCard", "de");
  const en = getIntlayer("DiscordCard", "en");
  const form = getIntlayer("SectionForm", "de");
  const failed = faker.lorem.sentence();
  const invalidUrl = faker.lorem.sentence();
  const invalidDays = faker.lorem.sentence();
  const webhookUrl = "https://discord.com/api/webhooks/1234567890/secret-token";
  const masked = "https://discord.com/api/webhooks/1234567890/••••••••";

  const { Story } = defineMeta({
    title: "Discord/DiscordCard",
    component: DiscordCard,
    args: {
      configured: true,
      settings: buildSettings({ discordPostTime: "07:30" }),
      webhookUrl: null,
      errors: {},
      testError: undefined,
    },
  });
</script>

<Story
  name="Connected"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.connected)).toBeVisible();
    await expect(canvas.getByText(de.schedule({ count: 7, time: "07:30" }))).toBeVisible();
    await expect(canvas.getByText(de.forConfirmed)).toBeVisible();
    await expect(canvas.getByText(localeNames.de)).toBeVisible();
    await expect(canvas.queryByText(/@everyone/u)).toBeNull();
    await expect(
      canvas.getByText(
        [de.gigStatus.confirmed, de.gigStatus.declined, de.gigStatus.cancelled].join(", "),
      ),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.edit })).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.sendTest })).toBeVisible();
  }}
/>

<Story
  name="Editing"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.edit }));

    const select = canvas.getByLabelText(de.localeLabel);
    await expect(select).toHaveValue("de");
    await expect(canvas.getByText(de.localeHint)).toBeVisible();
    await userEvent.selectOptions(select, "en");
    await userEvent.click(canvas.getByRole("button", { name: form.save }));

    await expect(await canvas.findByRole("button", { name: de.edit })).toBeVisible();
  }}
/>

<Story
  name="Everything off"
  args={{
    settings: buildSettings({
      discordRequestPing: false,
      discordAnswerReminder: false,
      discordNoticeConfirmed: false,
      discordNoticeDeclined: false,
      discordNoticeCancelled: false,
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.requestsOff)).toBeVisible();
  }}
/>

<Story
  name="Day before"
  args={{ settings: buildSettings({ discordReminderDays: 1, discordPostTime: "10:00" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.schedule({ count: 1, time: "10:00" }))).toBeVisible();
  }}
/>

<Story
  name="Same day"
  args={{ settings: buildSettings({ discordReminderDays: 0, discordPostTime: "08:00" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.scheduleSameDay({ time: "08:00" }))).toBeVisible();
  }}
/>

<Story
  name="Admin, editing the schedule"
  args={{
    webhookUrl,
    settings: buildSettings({ discordReminderDays: 0, discordPostTime: "08:00" }),
  }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.edit }));

    await expect(canvas.getByLabelText(de.reminderDaysLabel)).toHaveValue("0");
    const time = canvas.getByLabelText(de.postTimeLabel);
    await expect(time).toHaveValue("08:00");
    await expect(time).toHaveAttribute("name", "discordPostTime");
    await expect(canvas.getByText(de.postTimeHint)).toBeVisible();
  }}
/>

<Story
  name="Test sent"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.sendTest }));

    await expect(await canvas.findByText(de.testSent)).toBeVisible();
  }}
/>

<Story
  name="Test failed"
  args={{ testError: failed }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.sendTest }));

    await expect(await canvas.findByText(failed)).toBeVisible();
  }}
/>

<Story
  name="Not configured"
  args={{ configured: false }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.notConfigured)).toBeVisible();
    await expect(canvas.getByText(de.askAdmin)).toBeVisible();
    await expect(canvas.queryByLabelText(de.webhookLabel)).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.edit })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.sendTest })).toBeNull();
  }}
/>

<Story
  name="Admin, not configured"
  args={{ configured: false, webhookUrl: "" }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.setupHint)).toBeVisible();
    const input = canvas.getByLabelText(de.webhookLabel);
    await expect(input).toHaveValue("");

    await userEvent.type(input, webhookUrl);
    await userEvent.click(canvas.getByRole("button", { name: form.save }));

    await expect(input).toHaveValue(webhookUrl);
  }}
/>

<Story
  name="Admin, connected"
  args={{ webhookUrl }}
  parameters={asRole("admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(masked)).toBeVisible();
    await expect(canvas.queryByText(webhookUrl)).toBeNull();
  }}
/>

<Story
  name="Admin, editing"
  args={{ webhookUrl }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.edit }));

    await expect(canvas.getByLabelText(de.webhookLabel)).toHaveValue(webhookUrl);
    await expect(canvas.getByLabelText(de.localeLabel)).toHaveValue("de");
    await expect(canvas.getByText(de.webhookHint)).toBeVisible();
    await expect(canvas.getByLabelText(de.reminderDaysLabel)).toHaveValue("7");
    await expect(canvas.queryByRole("checkbox", { name: /@everyone/u })).toBeNull();
  }}
/>

<Story
  name="Admin, status notices"
  args={{ webhookUrl, settings: buildSettings({ discordNoticeDeclined: false }) }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByText([de.gigStatus.confirmed, de.gigStatus.cancelled].join(", ")),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.edit }));

    const confirmed = canvas.getByRole("checkbox", { name: de.noticeConfirmedLabel });
    await expect(confirmed).toBeChecked();
    await expect(confirmed).toHaveAccessibleDescription(de.noticeConfirmedHint);
    await expect(canvas.getByRole("checkbox", { name: de.noticeDeclinedLabel })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.noticeCancelledLabel })).toBeChecked();

    await userEvent.click(confirmed);
    await userEvent.click(canvas.getByRole("checkbox", { name: de.noticeDeclinedLabel }));

    const posted = Object.fromEntries(new FormData(confirmed.closest("form") ?? undefined));
    await expect(posted).toMatchObject({
      discordNoticeDeclined: "on",
      discordNoticeCancelled: "on",
    });
    await expect(posted).not.toHaveProperty("discordNoticeConfirmed");
  }}
/>

<Story
  name="Admin, invalid URL"
  args={{
    configured: false,
    webhookUrl: "",
    errors: { discordWebhookUrl: invalidUrl },
  }}
  parameters={asRole("admin")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(invalidUrl)).toBeVisible();
  }}
/>

<Story
  name="Admin, invalid reminder days"
  args={{ webhookUrl, errors: { discordReminderDays: invalidDays } }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.edit }));

    await expect(canvas.getByText(invalidDays)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.connected)).toBeVisible();
    await expect(canvas.queryByText(/webhooks/u)).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.edit })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.sendTest })).toBeNull();
  }}
/>

<Story
  name="English"
  args={{ settings: buildSettings({ discordLocale: "en" }) }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.connected)).toBeVisible();
    await expect(canvas.getByText(en.schedule({ count: 7, time: "10:00" }))).toBeVisible();
    await expect(canvas.getByText(localeNames.en)).toBeVisible();
    await expect(canvas.getByText(en.notices)).toBeVisible();
  }}
/>
