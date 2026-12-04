<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigNeighbour } from "#lib/testing/gigFixtures.js";

  import GigPager from "./GigPager.svelte";

  const previous = buildGigNeighbour({ date: "2026-11-14" });
  const next = buildGigNeighbour({ date: "2026-12-05" });

  const de = getIntlayer("GigPager", "de");
  const en = getIntlayer("GigPager", "en");

  const { Story } = defineMeta({
    title: "Gig/GigPager",
    component: GigPager,
    args: { previous, next },
  });
</script>

<Story
  name="BothNeighbours"
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: de.label })).toBeVisible();
    const previousLink = canvas.getByRole("link", { name: `${de.previous} Sa 14. Nov` });
    const nextLink = canvas.getByRole("link", { name: `${de.next} Sa 5. Dez` });
    await expect(previousLink).toHaveAttribute("href", `/gigs/${previous.id}`);
    await expect(nextLink).toHaveAttribute("href", `/gigs/${next.id}`);
    await expect(previousLink).toHaveAttribute("title", de.previous);
    await expect(nextLink).toHaveAttribute("title", de.next);
    const previousBox = previousLink.getBoundingClientRect();
    const nextBox = nextLink.getBoundingClientRect();
    await expect(nextBox.top).toBeCloseTo(previousBox.top, 1);
    await expect(nextBox.left).toBeCloseTo(previousBox.right - 1, 1);
  }}
/>

<Story
  name="OnlyPrevious"
  args={{ next: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: new RegExp(de.previous) })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: new RegExp(de.next) })).toBeNull();
  }}
/>

<Story
  name="OnlyNext"
  args={{ previous: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: new RegExp(de.next) })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: new RegExp(de.previous) })).toBeNull();
  }}
/>

<Story
  name="NoNeighbours"
  args={{ previous: null, next: null }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: new RegExp(de.previous) })).toBeNull();
    await expect(canvas.queryByRole("link", { name: new RegExp(de.next) })).toBeNull();
  }}
/>

<Story
  name="Mobile"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
    const previousLink = canvas.getByRole("link", { name: `${de.previous} Sa 14. Nov` });
    const nextLink = canvas.getByRole("link", { name: `${de.next} Sa 5. Dez` });
    const previousBox = previousLink.getBoundingClientRect();
    const nextBox = nextLink.getBoundingClientRect();
    await expect(previousBox.height).toBeLessThanOrEqual(44);
    await expect(nextBox.top).toBeCloseTo(previousBox.top, 1);
    await expect(nextBox.left).toBeCloseTo(previousBox.right - 1, 1);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${en.previous} Sat 14 Nov` })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${en.next} Sat 5 Dec` })).toBeVisible();
  }}
/>
