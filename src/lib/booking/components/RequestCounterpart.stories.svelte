<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { hiddenValue } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildContact, buildVenue } from "#lib/testing/fixtures.js";

  import RequestCounterpart from "./RequestCounterpart.svelte";

  const de = getIntlayer("RequestCounterpart", "de");
  const en = getIntlayer("RequestCounterpart", "en");
  const venue = buildVenue();
  const fresh = buildVenue();
  const act = buildAct();
  const booker = buildContact({ owners: [{ kind: "venue", id: venue.id }], roles: ["booker"] });
  const actBooker = buildContact({ owners: [{ kind: "act", id: act.id }], roles: ["booker"] });
  const festival = buildFestivalSummary();

  const { Story } = defineMeta({
    title: "Booking/RequestCounterpart",
    component: RequestCounterpart,
    args: {
      to: "venue",
      venues: [venue],
      acts: [act],
      contacts: [booker, actBooker],
      errors: {},
      onactcreated: fn(),
      onvenuecreated: fn(),
    },
  });
</script>

<Story
  name="To a venue asks its booker"
  args={{ venueId: venue.id }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByLabelText(de.act)).toBeNull();
    await expect(canvas.getByLabelText(de.venue)).toHaveTextContent(venue.name);
    await expect(hiddenValue(canvasElement, "contactId")).toBe(booker.id);
  }}
/>

<Story
  name="To a band asks the band's booker"
  args={{ to: "act", actId: act.id }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByLabelText(de.act)).toHaveTextContent(act.name);
    await expect(canvas.queryByLabelText(de.venue)).toBeNull();
    await expect(hiddenValue(canvasElement, "contactId")).toBe(actBooker.id);
  }}
/>

<Story
  name="To a venue offers a venue created for a date"
  args={{ createdVenues: [fresh], venueId: fresh.id }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.venue)).toHaveTextContent(fresh.name);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.contact)).toHaveTextContent(en.infoAddress);
  }}
/>

<Story
  name="A festival request leaves the day open"
  args={{ to: "festival", festivals: [festival], festivalId: festival.id }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(new RegExp(RegExp.escape(de.dateOpen), "u"))).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.contact })).toBeVisible();
  }}
/>

<Story
  name="A festival offer has no open day"
  args={{ to: "festival", festivals: [festival], festivalId: festival.id, stage: "pending" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(new RegExp(RegExp.escape(de.dateOpen), "u"))).toBeNull();
    await expect(canvas.getByRole("button", { name: de.contactAny })).toBeVisible();
  }}
/>
