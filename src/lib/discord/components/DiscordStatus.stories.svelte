<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import DiscordStatus from "./DiscordStatus.svelte";

  const de = getIntlayer("DiscordStatus", "de");
  const en = getIntlayer("DiscordStatus", "en");
  const failed = faker.lorem.sentence();
  const formattedDate = "Sa. 07.11.2026";

  const { Story } = defineMeta({
    title: "Discord/DiscordStatus",
    component: DiscordStatus,
    args: { status: { kind: "planned", on: "2026-11-07" }, time: "07:30", error: undefined },
  });
</script>

<Story
  name="Planned"
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(de.planned({ date: formattedDate, time: "07:30" })),
    ).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Due tomorrow"
  args={{ status: { kind: "due", today: false } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dueTomorrow({ time: "07:30" }))).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.sendNow })).toBeVisible();
  }}
/>

<Story
  name="Due today"
  args={{ status: { kind: "due", today: true } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dueToday({ time: "07:30" }))).toBeVisible();
  }}
/>

<Story
  name="Missed"
  args={{ status: { kind: "missed" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.missed)).toBeVisible();
    await expect(canvas.queryByText(de.dueTomorrow({ time: "07:30" }))).toBeNull();
    await expect(canvas.getByRole("button", { name: de.sendNow })).toBeVisible();
  }}
/>

<Story
  name="Sent"
  args={{ status: { kind: "sent", on: "2026-11-07", past: false } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.reminded({ date: formattedDate }))).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.resend }));

    await expect(await canvas.findByText(de.sent)).toBeVisible();
  }}
/>

<Story
  name="Sent for a past gig"
  args={{ status: { kind: "sent", on: "2026-11-07", past: true } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.reminded({ date: formattedDate }))).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Send failed"
  args={{ status: { kind: "sent", on: "2026-11-07", past: false }, error: failed }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.resend }));

    await expect(await canvas.findByText(failed)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ status: { kind: "sent", on: "2026-11-07", past: false } }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.reminded({ date: formattedDate }))).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="English"
  args={{ status: { kind: "due", today: false } }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.dueTomorrow({ time: "07:30" }))).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.sendNow })).toBeVisible();
  }}
/>
