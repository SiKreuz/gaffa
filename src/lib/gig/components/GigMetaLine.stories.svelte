<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildGigBasics } from "#lib/testing/fixtures.js";

  import GigMetaLine from "./GigMetaLine.svelte";

  const de = getIntlayer("StatusChip", "de");
  const en = getIntlayer("StatusChip", "en");
  const due = getIntlayer("RequestDue", "de");

  const { Story } = defineMeta({
    title: "Gig/GigMetaLine",
    component: GigMetaLine,
    args: {
      basics: buildGigBasics({ status: "confirmed", type: "headliner", date: "2026-11-21" }),
      invoiceStatus: "open",
      dealType: "fixedFee",
      today: "2026-10-28",
    },
  });
</script>

<Story
  name="Played"
  args={{ today: "2026-11-22" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.played)).toBeVisible();
  }}
/>

<Story
  name="Settled"
  args={{ today: "2026-11-22", invoiceStatus: "paid" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.settled)).toBeVisible();
  }}
/>

<Story
  name="SettledWithoutPayment"
  args={{ today: "2026-11-22", dealType: "unpaid" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.settled)).toBeVisible();
  }}
/>

<Story
  name="Upcoming"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.confirmed)).toBeVisible();
    await expect(canvas.getByText("· Headliner")).toBeVisible();
    await expect(canvas.getByText(/Samstag, 21\. November 2026 · in 24 Tagen/u)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.status.confirmed)).toBeVisible();
    await expect(canvas.getByText("· Headliner")).toBeVisible();
    await expect(canvas.getByText(/Saturday, November 21, 2026 · in 24 days/u)).toBeVisible();
  }}
/>

<Story
  name="Request open"
  args={{
    basics: buildGigBasics({ status: "pending", date: "2026-11-21", answerBy: "2026-11-11" }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.pending)).toBeVisible();
    await expect(canvas.getByText(due.daysLeft({ count: 14 }))).toBeVisible();
    await expect(
      canvas.getByText(due.until({ date: formatter("de").date("2026-11-11") })),
    ).toBeVisible();
  }}
/>

<Story
  name="Request without date"
  args={{ basics: buildGigBasics({ status: "pending", date: "2026-11-21", answerBy: null }) }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).not.toHaveTextContent(/·\s*·/u);
  }}
/>

<Story
  name="Request overdue"
  args={{
    basics: buildGigBasics({ status: "pending", date: "2026-11-21", answerBy: "2026-10-20" }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(due.overdue)).toBeVisible();
  }}
/>

<Story
  name="Request undecided"
  args={{ basics: buildGigBasics({ status: "pending", date: "2026-10-20" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(due.undecided)).toBeVisible();
  }}
/>
