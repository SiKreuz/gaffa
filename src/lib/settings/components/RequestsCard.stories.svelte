<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildSettings } from "#lib/testing/fixtures.js";
  import { asRole, atPath } from "#lib/testing/roles.js";

  import RequestsCard from "./RequestsCard.svelte";

  const de = getIntlayer("RequestsCard", "de");
  const en = getIntlayer("RequestsCard", "en");
  const form = getIntlayer("SectionForm", "de");
  const invalid = faker.lorem.sentence();
  const settings = buildSettings({
    answerDays: 14,
    discordRequestPing: true,
    discordAnswerReminder: true,
    discordAnswerReminderDays: 2,
    discordPostTime: "07:30",
  });

  const { Story } = defineMeta({
    title: "Settings/RequestsCard",
    component: RequestsCard,
    args: { settings, connected: true, admin: false, errors: {} },
  });
</script>

<Story
  name="Without admin"
  parameters={atPath("/settings", "logistics", "booking", "finance")}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByLabelText(de.answerDays)).toBeDisabled();
    await expect(canvas.getByLabelText(de.answerDays)).toHaveValue("14");
    await expect(canvas.getByRole("checkbox", { name: de.requestPingLabel })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.requestPingLabel })).toBeDisabled();
    await expect(canvas.getByLabelText(de.answerReminderDaysLabel)).toBeDisabled();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/requests");
  }}
/>

<Story
  name="Without admin, not connected"
  args={{ connected: false }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.askAdmin)).toBeVisible();
    await expect(canvas.queryByText(de.connectHint)).toBeNull();
  }}
/>

<Story
  name="Admin"
  args={{ admin: true }}
  parameters={asRole("admin")}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByLabelText(de.answerDays)).toHaveValue("14");
    await expect(canvas.getByRole("checkbox", { name: de.requestPingLabel })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.answerReminderLabel })).toBeChecked();
    await expect(canvas.getByLabelText(de.answerReminderDaysLabel)).toHaveValue("2");
    await expect(canvas.getByText(de.answerReminderDaysHint({ time: "07:30" }))).toBeVisible();
    await expect(canvasElement.querySelector("form")).toHaveAttribute(
      "action",
      "?/requestsDiscord",
    );
  }}
/>

<Story
  name="Admin, switching requests off"
  args={{ admin: true }}
  parameters={asRole("admin")}
  play={async ({ canvas, userEvent }) => {
    const requestPing = canvas.getByRole("checkbox", { name: de.requestPingLabel });
    await expect(requestPing).toHaveAccessibleDescription(de.requestPingHint);
    await userEvent.click(requestPing);

    await expect(requestPing).not.toBeChecked();
    const posted = Object.fromEntries(new FormData(requestPing.closest("form") ?? undefined));
    await expect(posted).toMatchObject({
      answerDays: "14",
      discordAnswerReminder: "on",
      discordAnswerReminderDays: "2",
    });
    await expect(posted).not.toHaveProperty("discordRequestPing");
    await userEvent.click(canvas.getByRole("button", { name: form.save }));
    await expect(await canvas.findByText(form.saved)).toBeVisible();
  }}
/>

<Story
  name="Admin, invalid answer reminder days"
  args={{ admin: true, errors: { discordAnswerReminderDays: invalid } }}
  parameters={asRole("admin")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: de.answerReminderDaysLabel }),
    ).toHaveAccessibleDescription(invalid);
  }}
/>

<Story
  name="Not connected"
  args={{ admin: true, connected: false }}
  parameters={asRole("admin")}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(de.connectHint)).toBeVisible();
    await expect(canvas.queryByLabelText(de.requestPingLabel)).not.toBeInTheDocument();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/requests");
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { answerDays: invalid } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerDays)).toHaveAccessibleDescription(
      new RegExp(invalid, "u"),
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerDays)).toBeDisabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
  }}
/>
