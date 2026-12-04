<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { hiddenValue } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildVenue } from "#lib/testing/fixtures.js";

  import NewGigCounterpart from "./NewGigCounterpart.svelte";

  const target = getIntlayer("RequestTargetSwitch", "de");
  const enTarget = getIntlayer("RequestTargetSwitch", "en");
  const who = getIntlayer("RequestCounterpart", "de");

  const { Story } = defineMeta({
    title: "Gig/NewGigCounterpart",
    component: NewGigCounterpart,
    args: {
      stage: "pending",
      venues: [buildVenue()],
      acts: [buildAct()],
      festivals: [buildFestivalSummary()],
      contacts: [],
      errors: {},
    },
  });
</script>

<Story
  name="A venue gig picks its venue"
  play={async ({ canvas, canvasElement }) => {
    await expect(hiddenValue(canvasElement, "to")).toBe("venue");
    await expect(canvas.getByLabelText(who.venue)).toBeVisible();
    await expect(canvas.queryByLabelText(who.act)).toBeNull();
  }}
/>

<Story
  name="A support gig picks its band"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.target.act }));

    await expect(hiddenValue(canvasElement, "to")).toBe("act");
    await expect(canvas.getByLabelText(who.act)).toBeVisible();
  }}
/>

<Story
  name="A festival gig picks its festival"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.target.festival }));

    await expect(canvas.getByLabelText(who.festival)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: enTarget.to })).toBeVisible();
  }}
/>
