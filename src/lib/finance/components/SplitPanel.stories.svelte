<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildPerson, buildSettlement, buildTour } from "#lib/testing/financeFixtures.js";
  import { buildSettings } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import SplitPanel from "./SplitPanel.svelte";

  const de = getIntlayer("SplitPanel", "de");
  const en = getIntlayer("SplitPanel", "en");
  const deSplit = getIntlayer("SplitBlock", "de");
  const deSettled = getIntlayer("SettledSplit", "de");

  const member = buildPerson();
  const tour = buildTour();

  const { Story } = defineMeta({
    title: "Finance/SplitPanel",
    component: SplitPanel,
    args: {
      settlement: null,
      profit: 400,
      settings: buildSettings({ bandCutPercent: 10, engineerMinimum: 150 }),
      gigs: [{ id: fakeId("gig"), label: "", engineerId: null, played: [member.id] }],
      members: [member],
      people: [member],
      booked: true,
    },
  });
</script>

<Story
  name="Preview"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: deSplit.title })).toBeVisible();
    await expect(canvas.getByText(/^40,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Nothing booked"
  args={{ booked: false }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="Settled"
  args={{ settlement: buildSettlement() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deSettled.settled)).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="On a tour"
  args={{ tour }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.withTour)).toBeVisible();
    await expect(canvas.getByRole("link", { name: tour.name })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ tour }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.withTour)).toBeVisible();
  }}
/>
