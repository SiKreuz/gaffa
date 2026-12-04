<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import DiscordRequestStatus from "./DiscordRequestStatus.svelte";

  const de = getIntlayer("DiscordRequestStatus", "de");
  const en = getIntlayer("DiscordRequestStatus", "en");
  const failed = faker.lorem.sentence();
  const posted = new Date("2027-05-03T16:42:00Z");
  const formattedDate = "Mo. 03.05.2027";

  const { Story } = defineMeta({
    title: "Discord/DiscordRequestStatus",
    component: DiscordRequestStatus,
    args: {
      gigStatus: "pending",
      requestAnnouncedAt: null,
      connected: true,
      requestPing: true,
      error: undefined,
    },
  });
</script>

<Story
  name="Unsent"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.unsent)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.sendNow }));

    await expect(await canvas.findByText(de.sent)).toBeVisible();
  }}
/>

<Story
  name="Posted"
  args={{ requestAnnouncedAt: posted }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.posted({ date: formattedDate }))).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Send failed"
  args={{ error: failed }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.sendNow }));

    await expect(await canvas.findByText(failed)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.unsent)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="English"
  args={{ requestAnnouncedAt: posted }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.posted({ date: "Mon, 05/03/2027" }))).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Not a request"
  args={{ gigStatus: "confirmed" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.unsent)).toBeNull();
  }}
/>

<Story
  name="Not connected"
  args={{ connected: false }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.unsent)).toBeNull();
  }}
/>

<Story
  name="Pings off"
  args={{ requestPing: false }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.unsent)).toBeNull();
  }}
/>
