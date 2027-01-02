<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewGigSummary, buildCrewOffer } from "#lib/testing/crewFixtures.js";

  import CrewGigList from "./CrewGigList.svelte";

  const de = getIntlayer("CrewGigList", "de");
  const en = getIntlayer("CrewGigList", "en");

  const today = "2026-11-18";
  const next = buildCrewGigSummary({ date: "2026-12-05" });
  const offer = buildCrewOffer({ date: "2026-12-12" });
  const unneeded = buildCrewOffer({ date: "2026-12-19" });
  const played = buildCrewGigSummary({ date: "2026-10-03" });

  const { Story } = defineMeta({
    title: "Gig/CrewGigList",
    component: CrewGigList,
    args: { gigs: [played, next], offers: [], unneeded: [], today },
  });
</script>

<Story
  name="UpcomingAndPast"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(canvas.getByText(de.intro)).toBeVisible();
    const upcoming = canvas.getByRole("region", { name: de.upcoming });
    const past = canvas.getByRole("region", { name: de.past });
    await expect(upcoming).toHaveTextContent(next.title);
    await expect(past).toHaveTextContent(played.title);
    await expect(upcoming).not.toHaveTextContent(played.title);
  }}
/>

<Story
  name="Open offers on top, gigs without need for them at the end"
  args={{ offers: [offer], unneeded: [unneeded] }}
  play={async ({ canvas }) => {
    const [first] = canvas.getAllByRole("region");
    await expect(first).toHaveAccessibleName(de.offers);
    await expect(first).toHaveTextContent(offer.title);
    const last = canvas.getByRole("region", { name: de.unneeded });
    await expect(last).toHaveTextContent(unneeded.title);
    await expect(canvas.queryByRole("link", { name: unneeded.title })).toBeNull();
  }}
/>

<Story
  name="Only open offers"
  args={{ gigs: [], offers: [offer] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: de.offers })).toBeVisible();
    await expect(canvas.queryByText(de.emptyTitle)).toBeNull();
  }}
/>

<Story
  name="Empty"
  args={{ gigs: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.emptyTitle)).toBeVisible();
    await expect(canvas.queryByRole("region", { name: de.past })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.intro)).toBeVisible();
    await expect(canvas.getByRole("region", { name: en.upcoming })).toBeVisible();
  }}
/>
