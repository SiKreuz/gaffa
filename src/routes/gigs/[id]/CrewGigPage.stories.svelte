<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewGig } from "#lib/testing/crewFixtures.js";
  import { buildCrewPage } from "#lib/testing/crewPageFixtures.js";
  import { buildMember, buildVenue } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import CrewGigPage from "./CrewGigPage.svelte";

  const member = buildMember();
  const venue = buildVenue({ notes: faker.lorem.sentence() });
  const notes = faker.lorem.sentence();
  const gig = buildCrewGig({
    basics: { title: faker.music.songName(), date: "2026-11-21", status: "confirmed", notes },
    venue,
    festival: {
      id: fakeId("festival"),
      name: "Waldrock",
      startDate: "2026-11-20",
      endDate: "2026-11-22",
    },
    answers: [{ userId: member.id, answer: "yes" }],
  });
  const withoutExtras = buildCrewGig({
    basics: { title: faker.music.songName(), date: "2026-11-21", status: "pending", notes: "" },
  });
  const link = `https://example.com/${faker.string.alpha(120)}`;
  const longNotes = {
    ...gig,
    basics: { ...gig.basics, notes: link },
    venue: { ...venue, notes: link },
    answers: [],
  };
  const attendance = getIntlayer("GigAttendance", "de");
  const note = getIntlayer("GigNote", "de");
  const en = getIntlayer("CrewGigPage", "en");

  const { Story } = defineMeta({
    title: "Gig/CrewGigPage",
    component: CrewGigPage,
    args: { data: { ...buildCrewPage(gig), members: [member], people: [member] }, form: null },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Notes, festival and who is coming"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(notes)).toBeVisible();
    await expect(canvas.getByText(venue.notes)).toBeVisible();
    await expect(canvas.getByText(/Waldrock 2026/u)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: /Waldrock/u })).toBeNull();
    await expect(canvas.getByRole("heading", { name: attendance.heading })).toBeVisible();
  }}
/>

<Story
  name="Without notes and festival"
  args={{ data: buildCrewPage(withoutExtras) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(note.notes)).toBeNull();
    await expect(canvas.queryByText(/Waldrock/u)).toBeNull();
  }}
/>

<Story
  name="Long notes on a phone"
  args={{ data: buildCrewPage(longNotes) }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(new RegExp(`^${en.atFestival}`, "u"))).toBeVisible();
  }}
/>
