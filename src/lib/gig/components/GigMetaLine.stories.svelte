<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigBasics } from "#lib/testing/fixtures.js";

  import GigMetaLine from "./GigMetaLine.svelte";

  const de = getIntlayer("StatusChip", "de");
  const en = getIntlayer("StatusChip", "en");

  const { Story } = defineMeta({
    title: "Gig/GigMetaLine",
    component: GigMetaLine,
    args: {
      basics: buildGigBasics({ status: "confirmed", type: "headliner", date: "2026-11-21" }),
      invoiceStatus: "open",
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
