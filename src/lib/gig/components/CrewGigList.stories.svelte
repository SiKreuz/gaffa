<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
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
  const farAway = buildCrewOffer({
    venue: { name: "Kulturzentrum Alte Spinnerei", city: "Garmisch-Partenkirchen" },
  });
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
  name="Open offers on top, gigs without need for them above the past ones"
  args={{ offers: [offer], unneeded: [unneeded] }}
  play={async ({ canvas }) => {
    const [first, second, third, last] = canvas.getAllByRole("region");
    await expect(first).toHaveAccessibleName(de.offers);
    await expect(first).toHaveTextContent(offer.title);
    await expect(second).toHaveAccessibleName(de.upcoming);
    await expect(third).toHaveAccessibleName(de.unneeded);
    await expect(third).toHaveTextContent(unneeded.title);
    await expect(last).toHaveAccessibleName(de.past);
    await expect(canvas.queryByRole("link", { name: unneeded.title })).toBeNull();
  }}
/>

<Story
  name="Shows the whole venue of a gig without need for them on a phone"
  args={{ gigs: [], unneeded: [farAway] }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const place = canvas.getByText(`${farAway.venue?.name}, ${farAway.venue?.city}`);
    await expect(place).toBeVisible();
    await expect(place.scrollWidth).toBeLessThanOrEqual(place.clientWidth);
    await expect(overflowing(canvasElement)).toEqual([]);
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
