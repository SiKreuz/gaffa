<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { hiddenValue } from "#lib/testing/dom.js";
  import { buildContact, buildVenue } from "#lib/testing/fixtures.js";

  import RequestCounterpart from "./RequestCounterpart.svelte";

  const de = getIntlayer("RequestCounterpart", "de");
  const en = getIntlayer("RequestCounterpart", "en");
  const venue = buildVenue();
  const act = buildAct();
  const booker = buildContact({ owners: [{ kind: "venue", id: venue.id }], roles: ["booker"] });
  const actBooker = buildContact({ owners: [{ kind: "act", id: act.id }], roles: ["booker"] });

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
    await expect(canvas.getByLabelText(de.venueOptional)).toBeVisible();
    await expect(hiddenValue(canvasElement, "contactId")).toBe(actBooker.id);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.contact)).toHaveTextContent(en.infoAddress);
  }}
/>
