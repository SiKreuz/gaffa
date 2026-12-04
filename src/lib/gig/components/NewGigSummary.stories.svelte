<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import NewGigSummary from "./NewGigSummary.svelte";

  const de = getIntlayer("NewGigSummary", "de");
  const en = getIntlayer("NewGigSummary", "en");
  const chip = getIntlayer("StatusChip", "de");

  const { Story } = defineMeta({
    title: "Gig/NewGigSummary",
    component: NewGigSummary,
    args: {
      stage: "requested",
      type: "club",
      count: 2,
      request: null,
      answerBy: "",
      dayOpen: false,
    },
  });
</script>

<Story
  name="Request"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(chip.status.requested)).toBeVisible();
    await expect(canvas.getByText(de.dates({ count: 2 }))).toBeVisible();
    await expect(canvas.getByText(de.next.requested.booking)).toBeVisible();
    await expect(canvas.getByText(de.next.requested.quiet)).toBeVisible();
  }}
/>

<Story
  name="Festival request"
  args={{ type: "festival", count: 1, dayOpen: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dayOpen)).toBeVisible();
  }}
/>

<Story
  name="Offer with Discord reminders"
  args={{ stage: "pending", count: 1, request: { reminderDays: 2 }, answerBy: "2027-03-01" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(chip.status.pending)).toBeVisible();
    await expect(canvas.getByText(de.discordReminds({ count: 2 }))).toBeVisible();
    await expect(canvas.getByText(de.next.route)).toBeVisible();
  }}
/>

<Story
  name="Offer without Discord"
  args={{ stage: "pending", count: 1 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.next.pending.app)).toBeVisible();
    await expect(canvas.queryByText(de.discordAsks)).toBeNull();
  }}
/>

<Story
  name="Fixed gig"
  args={{ stage: "confirmed", type: "private", count: 1, request: { reminderDays: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(chip.status.confirmed)).toBeVisible();
    await expect(canvas.getByText(de.type.private)).toBeVisible();
    await expect(canvas.getByText(de.next.confirmed.discord)).toBeVisible();
    await expect(canvas.getByText(de.next.confirmed.calendar)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.next.requested.booking)).toBeVisible();
  }}
/>

<Story
  name="No date yet"
  args={{ count: 0 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noDate)).toBeVisible();
  }}
/>
