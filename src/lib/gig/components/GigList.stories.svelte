<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigSummary } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import GigList from "./GigList.svelte";

  const de = getIntlayer("GigList", "de");
  const { tasks } = getIntlayer("gig", "de");
  const tour = { id: fakeId("tour"), name: faker.lorem.words(8) };
  const longTitle = faker.lorem.words(14);
  const gigs = [
    buildGigSummary({ date: "2026-12-04", tour, getIn: "15:30", tripKm: 413, net: 2111.94 }),
    buildGigSummary({ date: "2026-12-05", tour, title: longTitle, net: 12_211.94 }),
    buildGigSummary({ date: "2026-12-12", getIn: "", tripKm: null, net: 0 }),
    buildGigSummary({ date: "2027-01-09", status: "requested", answerBy: null }),
  ];
  const label = faker.lorem.words(2);

  const { Story } = defineMeta({
    title: "Gig/GigList",
    component: GigList,
    args: { gigs, label },
    parameters: asRole("booking"),
  });

  function lefts(canvasElement: HTMLElement, cellLabel: string) {
    return [...canvasElement.querySelectorAll("[data-slot=column-list-row] .sr-only")]
      .filter((element) => element.textContent === cellLabel)
      .map((element) => Math.round(element.parentElement?.getBoundingClientRect().left ?? 0));
  }
</script>

<Story
  name="ColumnsLineUpOnADesktop"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("list", { name: label })).toBeVisible();
    await expect(canvas.getByText(tour.name)).toBeVisible();
    await expect(canvas.queryByText(tasks)).toBeNull();
    await expect(new Set(lefts(canvasElement, String(de.net))).size).toBe(1);
    await expect(new Set(lefts(canvasElement, String(de.distance))).size).toBe(1);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="RowsOnATablet"
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas, canvasElement }) => {
    const title = canvas.getByText(longTitle, { exact: false });
    await expect(title.getBoundingClientRect().width).toBeGreaterThan(200);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="RowsOnAPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
