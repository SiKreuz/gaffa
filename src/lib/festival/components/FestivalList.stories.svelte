<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";

  import FestivalList from "./FestivalList.svelte";

  const thisYear = buildFestivalSummary({
    name: "Waldrock",
    startDate: "2027-06-11",
    endDate: "2027-06-13",
  });
  const lastYear = buildFestivalSummary({
    name: "Waldrock",
    startDate: "2026-06-12",
    endDate: "2026-06-14",
  });

  const { Story } = defineMeta({
    title: "Festival/FestivalList",
    component: FestivalList,
    args: { festivals: [lastYear, thisYear] },
  });

  const de = getIntlayer("FestivalList", "de");
  const en = getIntlayer("FestivalList", "en");
</script>

<Story
  name="Grouped by year"
  play={async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading").map((heading) => heading.textContent?.trim());
    await expect(headings).toStrictEqual(["2027", "2026"]);
    await expect(canvas.getByRole("link", { name: /Waldrock 2027/u })).toHaveAttribute(
      "href",
      `/festivals/${thisYear.id}`,
    );
    await expect(canvas.getByText("11.–13.06.")).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ festivals: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ festivals: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.empty)).toBeVisible();
  }}
/>
