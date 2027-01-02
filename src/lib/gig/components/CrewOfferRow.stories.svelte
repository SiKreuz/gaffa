<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewOffer } from "#lib/testing/crewFixtures.js";

  import CrewOfferRow from "./CrewOfferRow.svelte";

  const de = getIntlayer("CrewAnswerForm", "de");
  const en = getIntlayer("CrewAnswerForm", "en");
  const offer = buildCrewOffer({ getIn: "16:30" });

  const { Story } = defineMeta({
    title: "Gig/CrewOfferRow",
    component: CrewOfferRow,
    args: { offer },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: offer.title })).toHaveAttribute(
      "href",
      expect.stringContaining(`/gigs/${offer.id}`),
    );
    await expect(canvas.getByText("16:30")).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.yes })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  }}
/>

<Story
  name="English on a phone"
  args={{ offer: { ...offer, answer: "yes" } }}
  globals={{ locale: "en", viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: en.yes })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
