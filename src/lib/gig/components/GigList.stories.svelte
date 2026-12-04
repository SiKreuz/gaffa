<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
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
  const pastGigs = [
    buildGigSummary({ date: "2026-11-28" }),
    buildGigSummary({ date: "2026-09-13", tour }),
    buildGigSummary({ date: "2026-09-11", tour }),
    buildGigSummary({ date: "2025-04-12" }),
  ];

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

<Story
  name="TourHeaderSticksBelowTheColumns"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    const tourLink = canvas.getByRole("link", { name: (name) => name.includes(tour.name) });
    const style = getComputedStyle(tourLink);
    await expect(style.position).toBe("sticky");
    await expect(style.top).toBe("32px");
  }}
/>

<Story
  name="ByYear"
  args={{ gigs: pastGigs, byYear: true }}
  play={async ({ canvas, canvasElement }) => {
    const years = canvas.getAllByRole("heading", { level: 3 }).map((heading) => heading.id);
    await expect(years).toStrictEqual(["year-2026", "year-2025"]);
    await expect(canvas.getByRole("heading", { level: 3, name: /2026/u })).toHaveTextContent(
      de.gigCount({ count: 3 }),
    );
    const months = canvas
      .getAllByRole("heading", { level: 4 })
      .map((heading) => heading.textContent);
    await expect(months).toStrictEqual(["November", "September", "April"]);
    await expect(canvasElement.querySelector("#year-2025")).not.toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ gigs: pastGigs, byYear: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 4, name: "November" })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 3, name: /2025/u })).toHaveTextContent(
      getIntlayer("GigList", "en").gigCount({ count: 1 }),
    );
  }}
/>

<Story
  name="HighlightsTheTour"
  args={{ needle: tour.name.split(" ")[0] }}
  play={async ({ canvas }) => {
    const tourLink = canvas.getByRole("link", { name: (name) => name.includes(tour.name) });
    await expect(tourLink.querySelector("mark")?.textContent).toBe(tour.name.split(" ")[0]);
  }}
/>
