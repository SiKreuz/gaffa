<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewOffer } from "#lib/testing/crewFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import CrewOfferPage from "./CrewOfferPage.svelte";

  const de = getIntlayer("CrewOfferPage", "de");
  const en = getIntlayer("CrewOfferPage", "en");
  const offer = buildCrewOffer({ departure: "13:00", getIn: "16:30", showTime: "21:00" });

  const { Story } = defineMeta({
    title: "Gig/CrewOfferPage",
    component: CrewOfferPage,
    args: { offer },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Open offer"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: offer.title })).toBeVisible();
    await expect(canvas.getByRole("region", { name: de.heading })).toBeVisible();
    await expect(canvasElement.querySelector("#rsvp")).toBeVisible();
    for (const time of ["13:00", "16:30", "21:00"]) {
      await expect(canvas.getByText(time)).toBeVisible();
    }
  }}
/>

<Story
  name="Without venue and times"
  args={{ offer: buildCrewOffer({ venue: null }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.getIn)).toBeNull();
  }}
/>

<Story
  name="English on a phone"
  globals={{ locale: "en", viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(en.hint)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
