<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildGigSummary } from "#lib/testing/fixtures.js";

  import NextGigCard from "./NextGigCard.svelte";

  const gig = buildGigSummary({
    date: "2026-11-21",
    departure: "13:00",
    getIn: "16:00",
    showTime: "21:00",
    tripKm: 459,
    net: 1240,
  });

  const { Story } = defineMeta({
    title: "Gig/NextGigCard",
    component: NextGigCard,
    args: { gig, today: "2026-10-28" },
  });
</script>

<Story
  name="InDays"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Nächster Gig" })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: gig.title })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}`,
    );
    await expect(canvas.getByText("in 24 Tagen")).toBeVisible();
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("459 km")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Tagesplan" })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}/tagesplan`,
    );
  }}
/>

<Story
  name="Today"
  args={{ today: "2026-11-21" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Heute")).toBeVisible();
  }}
/>
