<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import SearchHints from "./SearchHints.svelte";

  const de = getIntlayer("SearchHints", "de");
  const en = getIntlayer("SearchHints", "en");

  const { Story } = defineMeta({
    title: "Gig/SearchHints",
    component: SearchHints,
    args: {
      query: { statuses: ["confirmed"], past: false, q: "Rakete" },
      shown: 0,
      tabs: { upcoming: 0, past: 3 },
      otherStatuses: 0,
    },
  });
</script>

<Story
  name="MatchesInTheOtherTab"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.pastMatches({ count: 3 }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.showPast })).toHaveAttribute(
      "href",
      "/?past=1&q=Rakete",
    );
    await expect(canvas.getByRole("link", { name: de.showPast })).toHaveAttribute(
      "data-sveltekit-reset",
      "false",
    );
  }}
/>

<Story
  name="MatchesWithOtherStatuses"
  args={{ shown: 1, tabs: { upcoming: 1, past: 3 }, otherStatuses: 2 }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: de.showPast })).toBeNull();
    await expect(canvas.getByText(de.otherStatusMatches({ count: 2 }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.searchAllStatuses })).toHaveAttribute(
      "href",
      "/?status=requested%2Cpending%2Cconfirmed%2Cdeclined%2Ccancelled&q=Rakete",
    );
  }}
/>

<Story
  name="NothingWithoutASearch"
  args={{ query: { statuses: ["confirmed"], past: true, q: "" }, otherStatuses: 0 }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement.textContent?.trim()).toBe("");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{
    query: { statuses: ["confirmed"], past: true, q: "Rakete" },
    tabs: { upcoming: 1, past: 0 },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.upcomingMatches({ count: 1 }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.showUpcoming })).toHaveAttribute(
      "href",
      "/?q=Rakete",
    );
  }}
/>
