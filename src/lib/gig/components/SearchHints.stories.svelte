<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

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
      onfocuslost: fn(),
    },
  });

  const noMatches = { shown: 0, tabs: { upcoming: 0, past: 3 }, otherStatuses: 2 };
  const matches = { shown: 3, tabs: { upcoming: 0, past: 3 }, otherStatuses: 0 };

  let results = $state(noMatches);
  let list = $state<HTMLElement>();

  function startWithoutMatches() {
    results = noMatches;
  }
</script>

{#snippet inList()}
  <input type="search" aria-label="Search" />
  <section bind:this={list} aria-label="Matches" tabindex="-1">
    <SearchHints
      query={{ statuses: ["confirmed"], past: false, q: "Rakete" }}
      {...results}
      onfocuslost={() => list?.focus()}
    />
  </section>
{/snippet}

<Story
  name="FocusMovesToTheMatchesInTheOtherTab"
  asChild
  beforeEach={startWithoutMatches}
  play={async ({ canvas }) => {
    const hint = canvas.getByRole("link", { name: de.showPast });
    hint.focus();

    results = matches;

    await waitFor(() => expect(hint).not.toBeInTheDocument());
    await expect(canvas.getByRole("region", { name: "Matches" })).toHaveFocus();
  }}
>
  {@render inList()}
</Story>

<Story
  name="FocusMovesToTheMatchesWithOtherStatuses"
  asChild
  beforeEach={startWithoutMatches}
  play={async ({ canvas }) => {
    const hint = canvas.getByRole("link", { name: de.searchAllStatuses });
    hint.focus();

    results = matches;

    await waitFor(() => expect(hint).not.toBeInTheDocument());
    await expect(canvas.getByRole("region", { name: "Matches" })).toHaveFocus();
  }}
>
  {@render inList()}
</Story>

<Story
  name="FocusStaysOnAHintThatRemains"
  asChild
  beforeEach={startWithoutMatches}
  play={async ({ canvas }) => {
    const hint = canvas.getByRole("link", { name: de.showPast });
    const leaving = canvas.getByRole("link", { name: de.searchAllStatuses });
    hint.focus();

    results = { ...noMatches, otherStatuses: 0 };

    await waitFor(() => expect(leaving).not.toBeInTheDocument());
    await expect(hint).toHaveFocus();
  }}
>
  {@render inList()}
</Story>

<Story
  name="FocusStaysInTheSearchField"
  asChild
  beforeEach={startWithoutMatches}
  play={async ({ canvas }) => {
    const hint = canvas.getByRole("link", { name: de.showPast });
    canvas.getByRole("searchbox").focus();

    results = matches;

    await waitFor(() => expect(hint).not.toBeInTheDocument());
    await expect(canvas.getByRole("searchbox")).toHaveFocus();
  }}
>
  {@render inList()}
</Story>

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
  play={async ({ args, canvasElement }) => {
    await expect(canvasElement.textContent?.trim()).toBe("");
    await expect(args.onfocuslost).not.toHaveBeenCalled();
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
