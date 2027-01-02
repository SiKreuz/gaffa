<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCrewOfferDetail } from "#lib/testing/crewFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import CrewOfferPage from "./CrewOfferPage.svelte";

  const de = getIntlayer("CrewOfferPage", "de");
  const en = getIntlayer("CrewOfferPage", "en");
  const { status } = getIntlayer("StatusChip", "de");
  const offer = buildCrewOfferDetail({
    departure: "13:00",
    getIn: "16:30",
    showTime: "21:00",
    expectedPay: 187.5,
    status: "pending",
  });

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
    await expect(canvas.getByText(status.pending)).toBeVisible();
    await expect(canvas.getByText(de.bandUndecided)).toBeVisible();
    await expect(canvas.queryByText(de.noMessage)).toBeNull();
    const pay = canvas.getByRole("region", { name: de.pay });
    await expect(pay).toHaveTextContent(/187,50\s€/u);
    await expect(pay).toHaveTextContent(de.payHint);
  }}
/>

<Story
  name="Confirmed gig, answered"
  args={{ offer: buildCrewOfferDetail({ answer: "yes" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(status.confirmed)).toBeVisible();
    await expect(canvas.queryByText(de.bandUndecided)).toBeNull();
    await expect(canvas.getByText(de.noMessage)).toBeVisible();
  }}
/>

<Story
  name="Answered with a no"
  args={{ offer: buildCrewOfferDetail({ answer: "no" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.noMessage)).toBeNull();
  }}
/>

<Story
  name="Pay still open"
  args={{ offer: buildCrewOfferDetail({ expectedPay: null }) }}
  play={async ({ canvas }) => {
    const pay = canvas.getByRole("region", { name: de.pay });
    await expect(pay).toHaveTextContent(de.payOpen);
    await expect(pay).not.toHaveTextContent("€");
    await expect(canvas.queryByText(de.payHint)).toBeNull();
  }}
/>

<Story
  name="No pay expected"
  args={{ offer: buildCrewOfferDetail({ expectedPay: 0 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: de.pay })).toHaveTextContent(/0,00\s€/u);
  }}
/>

<Story
  name="Without venue and times"
  args={{ offer: buildCrewOfferDetail({ venue: null }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.getIn)).toBeNull();
  }}
/>

<Story
  name="English on a phone"
  globals={{ locale: "en", viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(en.hint)).toBeVisible();
    await expect(canvas.getByText(en.payHint)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
