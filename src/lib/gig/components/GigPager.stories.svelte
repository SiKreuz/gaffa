<script module lang="ts">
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
    await expect(canvas.queryByRole("link", { name: de.allGigs })).toBeNull();
    await expect(canvas.getByRole("navigation", { name: de.label })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${de.previous} Sa 14. Nov` })).toHaveAttribute(
      "href",
      `/gigs/${previous.id}`,
    );
    await expect(canvas.getByRole("link", { name: `${de.next} Sa 5. Dez` })).toHaveAttribute(
      "href",
      `/gigs/${next.id}`,
    );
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
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.allGigs })).toHaveAttribute("href", "/");
    await expect(canvas.getByRole("link", { name: new RegExp(de.next) })).toBeVisible();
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
