<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import GigListToolbar from "./GigListToolbar.svelte";

  const counts = { requested: 4, pending: 2, confirmed: 7, declined: 3, cancelled: 2 };
  const tabs = { upcoming: 7, past: 31 };

  const de = getIntlayer("GigListToolbar", "de");
  const en = getIntlayer("GigListToolbar", "en");

  const { Story } = defineMeta({
    title: "Gig/GigListToolbar",
    component: GigListToolbar,
    args: {
      query: { statuses: ["confirmed"], past: false, q: "" },
      counts,
      tabs,
      years: [],
      onsearch: fn(),
    },
  });
</script>

<Story
  name="Upcoming"
  play={async ({ canvas }) => {
    const timeframe = canvas.getByRole("navigation", { name: de.timeframe });
    await expect(timeframe).toBeVisible();
    const upcoming = canvas.getByRole("link", { name: `${de.upcoming} 7` });
    await expect(upcoming).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: `${de.past} 31` })).toHaveAttribute(
      "href",
      "/?past=1",
    );
    await expect(canvas.queryByRole("navigation", { name: de.jumpTo })).toBeNull();
    await expect(upcoming).toHaveAttribute("data-sveltekit-reset", "false");
  }}
/>

<Story
  name="PastKeepsTheStatuses"
  args={{
    query: { statuses: ["pending", "confirmed"], past: true, q: "" },
    years: ["2026", "2025"],
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${de.past} 31` })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: `${de.upcoming} 7` })).toHaveAttribute(
      "href",
      "/?status=pending%2Cconfirmed",
    );
    const jump = canvas.getByRole("navigation", { name: de.jumpTo });
    await expect(jump).toBeVisible();
    await expect(canvas.getByRole("link", { name: "2025" })).toHaveAttribute("href", "#year-2025");
  }}
/>

<Story
  name="OneYearNeedsNoJump"
  args={{ query: { statuses: ["confirmed"], past: true, q: "" }, years: ["2026"] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("navigation", { name: de.jumpTo })).toBeNull();
  }}
/>

<Story
  name="StaysOnTop"
  play={async ({ canvasElement }) => {
    const toolbar = canvasElement.querySelector("[data-toolbar]");
    await expect(toolbar).not.toBeNull();
    await expect(getComputedStyle(toolbar ?? canvasElement).position).toBe("sticky");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ query: { statuses: ["confirmed"], past: true, q: "" }, years: ["2026", "2025"] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${en.past} 31` })).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: en.jumpTo })).toBeVisible();
  }}
/>

<Story
  name="ManyYearsOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas }) => {
    const jump = canvas.getByRole("navigation", { name: de.jumpTo });
    await expect(canvas.getByRole("link", { name: "2019" })).toBeVisible();
    await expect(overflowing(jump)).toEqual([]);
    await expect(jump.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  }}
>
  <div class="px-4">
    <GigListToolbar
      query={{ statuses: ["confirmed"], past: true, q: "" }}
      {counts}
      {tabs}
      years={["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"]}
      onsearch={fn()}
    />
  </div>
</Story>

<Story
  name="Search"
  play={async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("searchbox", { name: de.search });
    await userEvent.type(field, "Rakete");
    await expect(args.onsearch).toHaveBeenLastCalledWith("Rakete");
  }}
/>

<Story
  name="SlashFocusesTheSearch"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("searchbox", { name: de.search });
    await userEvent.keyboard("/");
    await expect(field).toHaveFocus();
    await expect(field).toHaveValue("");
  }}
/>

<Story
  name="LinksKeepTheSearch"
  args={{ query: { statuses: ["confirmed"], past: false, q: "Rakete" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox", { name: de.search })).toHaveValue("Rakete");
    await expect(canvas.getByRole("link", { name: `${de.past} 31` })).toHaveAttribute(
      "href",
      "/?past=1&q=Rakete",
    );
  }}
/>
