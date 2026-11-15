<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";

  import RequestDue from "./RequestDue.svelte";

  const de = getIntlayer("RequestDue", "de");
  const en = getIntlayer("RequestDue", "en");
  const { date } = formatter("de");

  const { Story } = defineMeta({
    title: "Gig/RequestDue",
    component: RequestDue,
    args: { request: { kind: "open", answerBy: "2026-11-28", daysLeft: 14 } },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.until({ date: date("2026-11-28") }))).toBeVisible();
    await expect(canvas.getByText(de.daysLeft({ count: 14 }))).toBeVisible();
  }}
/>

<Story
  name="Open, due today"
  args={{ request: { kind: "open", answerBy: "2026-11-28", daysLeft: 0 } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dueToday)).toBeVisible();
  }}
/>

<Story
  name="Open, compact"
  args={{ compact: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.until({ date: date("2026-11-28") }))).toBeVisible();
    await expect(canvas.queryByText(de.daysLeft({ count: 14 }))).not.toBeInTheDocument();
  }}
/>

<Story
  name="Overdue"
  args={{ request: { kind: "overdue", answerBy: "2026-11-10" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.overdue)).toBeVisible();
  }}
/>

<Story
  name="Overdue, compact"
  args={{ request: { kind: "overdue", answerBy: "2026-11-10" }, compact: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.overdue)).toBeVisible();
    await expect(canvas.getByText(de.since({ date: date("2026-11-10") }))).toBeVisible();
  }}
/>

<Story
  name="Undecided"
  args={{ request: { kind: "undecided" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.undecided)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ request: { kind: "undecided" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.undecided)).toBeVisible();
  }}
/>
