<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildGigBasics } from "#lib/testing/fixtures.js";

  import GigMetaLine from "./GigMetaLine.svelte";

  const { Story } = defineMeta({
    title: "Gig/GigMetaLine",
    component: GigMetaLine,
    args: {
      basics: buildGigBasics({ status: "confirmed", type: "headliner", date: "2026-11-21" }),
      today: "2026-10-28",
    },
  });
</script>

<Story
  name="Upcoming"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bestätigt")).toBeVisible();
    await expect(canvas.getByText("· Headliner")).toBeVisible();
    await expect(canvas.getByText(/Samstag, 21\. November 2026 · in 24 Tagen/u)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Confirmed")).toBeVisible();
    await expect(canvas.getByText("· Headliner")).toBeVisible();
    await expect(canvas.getByText(/Saturday, November 21, 2026 · in 24 days/u)).toBeVisible();
  }}
/>
