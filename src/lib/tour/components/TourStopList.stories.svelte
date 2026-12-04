<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildTourStop } from "#lib/testing/tourFixtures.js";

  import TourStopList from "./TourStopList.svelte";

  const [firstTitle, lastTitle] = faker.helpers.uniqueArray(faker.music.songName, 2);
  const first = buildTourStop({ title: firstTitle, distanceKm: 120 });
  const last = buildTourStop({ title: lastTitle, ownTravel: true, returnKm: 80 });
  const legs = [
    { stop: first, from: null, returnsHome: false, cost: 42 },
    { stop: last, from: first, returnsHome: true, cost: null },
  ];

  const longStop = buildTourStop({ title: faker.lorem.words(10), distanceKm: 412.6 });

  const de = getIntlayer("TourStopList", "de");
  const en = getIntlayer("TourStopList", "en");

  const { Story } = defineMeta({
    title: "Tour/TourStopList",
    component: TourStopList,
    args: { legs },
  });
</script>

<Story
  name="Stops"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: first.title })).toBeVisible();
    await expect(canvas.getByRole("link", { name: last.title })).toBeVisible();
    await expect(canvas.getByText(de.ownTravel)).toBeVisible();
    await expect(canvas.getByText(de.distanceMissing, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.ownTravel)).toBeVisible();
    await expect(canvas.getByText(en.distanceMissing, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="RouteProblem"
  args={{
    legs: [
      {
        stop: buildTourStop({ routeError: "venueAddressNotFound" }),
        from: null,
        returnsHome: true,
        cost: null,
      },
    ],
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.routeProblem.venueAddressNotFound)).toBeVisible();
  }}
/>

<Story
  name="LongTitleOnAPhone"
  args={{ legs: [{ stop: longStop, from: null, returnsHome: false, cost: 288.06 }] }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole("link", { name: longStop.title });
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
