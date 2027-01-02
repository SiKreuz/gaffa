<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewGigSummary } from "#lib/testing/crewFixtures.js";

  import CrewGigRow from "./CrewGigRow.svelte";

  const de = getIntlayer("CrewGigRow", "de");
  const en = getIntlayer("CrewGigRow", "en");
  const statusDe = getIntlayer("StatusChip", "de");
  const statusEn = getIntlayer("StatusChip", "en");

  const placed = buildCrewGigSummary({
    getIn: "16:00",
    sleepsAt: { name: "Hotel am Ring", type: "hotel", position: 0 },
    car: "Bandbus",
  });

  const { Story } = defineMeta({
    title: "Gig/CrewGigRow",
    component: CrewGigRow,
    args: { gig: placed, today: "2026-01-01" },
  });
</script>

<Story
  name="Placed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: placed.title })).toHaveAttribute(
      "href",
      `/gigs/${placed.id}`,
    );
    await expect(
      canvas.getByText(new RegExp(RegExp.escape(placed.venue?.name ?? ""), "u")),
    ).toBeVisible();
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("Hotel am Ring")).toBeVisible();
    await expect(canvas.getByText("Bandbus")).toBeVisible();
  }}
/>

<Story
  name="UnnamedSpot"
  args={{ gig: buildCrewGigSummary({ sleepsAt: { name: "", type: null, position: 1 } }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.numbered({ number: 2 }))).toBeVisible();
  }}
/>

<Story
  name="NoSpotYet"
  args={{ gig: buildCrewGigSummary() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noSpot)).toBeVisible();
    await expect(canvas.getByText(de.noSeat)).toBeVisible();
  }}
/>

<Story
  name="NotNeeded"
  args={{ gig: buildCrewGigSummary({ accommodationNotNeeded: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.notNeeded)).toBeVisible();
    await expect(canvas.queryByText(de.noSpot)).toBeNull();
  }}
/>

<Story
  name="Dropped out"
  args={{ gig: buildCrewGigSummary({ date: "2026-10-03", answer: "no" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.droppedOut)).toBeVisible();
  }}
/>

<Story
  name="Dropped out of a gig that is over"
  args={{ gig: buildCrewGigSummary({ date: "2026-10-03", answer: "no" }), today: "2026-12-01" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.droppedOut)).toBeNull();
  }}
/>

<Story
  name="Settled"
  args={{ gig: buildCrewGigSummary({ date: "2026-10-03", settled: true }), today: "2026-12-01" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(statusDe.status.settled)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ gig: buildCrewGigSummary({ status: "pending" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.noSpot)).toBeVisible();
    await expect(canvas.getByText(statusEn.status.pending)).toBeVisible();
  }}
/>
