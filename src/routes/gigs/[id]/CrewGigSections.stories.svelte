<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { expect, within } from "storybook/test";

  import { buildCrewGig } from "#lib/testing/crewFixtures.js";
  import { buildCar, buildGigAccommodation } from "#lib/testing/fixtures.js";
  import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
  import { asRole, buildAuthUser } from "#lib/testing/roles.js";
  import { buildBranding } from "#lib/testing/settingsFixtures.js";

  import CrewGigSections from "./CrewGigSections.svelte";

  const gig = buildCrewGig({
    accommodation: buildGigAccommodation({ spots: [buildLodging()] }),
    travel: {
      distanceKm: null,
      durationMin: null,
      returnKm: null,
      returnMin: null,
      cars: [buildCar()],
      passengers: [],
    },
  });
  const failure = faker.lorem.sentence();
  const refused = (section: string) => ({ section, errors: { _: failure }, values: {} });

  const { Story } = defineMeta({
    title: "Gig/CrewGigSections",
    component: CrewGigSections,
    args: {
      data: {
        view: "crew",
        gig,
        setlist: [],
        members: [],
        files: [],
        entries: [],
        user: buildAuthUser("crew"),
        locale: "de",
        overdueTasks: 0,
        dueFollowUps: 0,
        discordReminder: null,
        branding: buildBranding(),
        accountUrl: null,
      },
      form: null,
    },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Refused seat"
  args={{ form: refused("travel") }}
  play={async ({ canvasElement }) => {
    const travel = canvasElement.querySelector<HTMLElement>("#travel");
    await expect(travel).not.toBeNull();
    await expect(within(travel ?? canvasElement).getByText(failure)).toBeVisible();
  }}
/>

<Story
  name="Refused sleeping spot"
  args={{ form: refused("accommodation") }}
  play={async ({ canvasElement }) => {
    const accommodation = canvasElement.querySelector<HTMLElement>("#accommodation");
    await expect(accommodation).not.toBeNull();
    await expect(within(accommodation ?? canvasElement).getByText(failure)).toBeVisible();
  }}
/>
