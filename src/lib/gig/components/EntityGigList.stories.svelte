<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { fakeId } from "#lib/testing/ids.js";

  import EntityGigList from "./EntityGigList.svelte";

  const de = getIntlayer("EntityGigList", "de");
  const title = faker.lorem.words(2);
  const longTitle = faker.lorem.words(14);
  const venue = { name: faker.lorem.words(9), city: faker.location.city() };
  const gigs = [
    {
      id: fakeId("gig"),
      title: longTitle,
      date: "2026-11-14",
      status: "confirmed" as const,
      venue,
    },
    {
      id: fakeId("gig"),
      title: faker.lorem.word(),
      date: "2026-12-04",
      status: "pending" as const,
      venue: null,
    },
  ];

  const { Story } = defineMeta({
    title: "Gig/EntityGigList",
    component: EntityGigList,
    args: { title, gigs },
  });
</script>

<Story
  name="OnAPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: title })).toBeVisible();
    const link = canvas.getByRole("link", { name: new RegExp(longTitle, "u") });
    await expect(link.getBoundingClientRect().width).toBeGreaterThan(200);
    await expect(canvas.getByText(de.venueOpen)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="ColumnsOnADesktop"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(`${venue.name}, ${venue.city}`)).toBeVisible();
    const rows = [...canvasElement.querySelectorAll("[data-slot=column-list-row]")];
    const lefts = rows.map((row) => Math.round(row.children[1]?.getBoundingClientRect().left ?? 0));
    await expect(new Set(lefts).size).toBe(1);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="Empty"
  args={{ gigs: [], empty: title }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("list")).toBeNull();
  }}
/>
