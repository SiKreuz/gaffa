<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewGigSummary } from "#lib/testing/crewFixtures.js";

  import CrewGigList from "./CrewGigList.svelte";

  const de = getIntlayer("CrewGigList", "de");
  const en = getIntlayer("CrewGigList", "en");

  const today = "2026-11-18";
  const next = buildCrewGigSummary({ date: "2026-12-05" });
  const played = buildCrewGigSummary({ date: "2026-10-03" });

  const { Story } = defineMeta({
    title: "Gig/CrewGigList",
    component: CrewGigList,
    args: { gigs: [played, next], today },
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
