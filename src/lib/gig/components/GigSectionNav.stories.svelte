<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";
  import { page } from "vitest/browser";

  import GigSectionNav from "./GigSectionNav.svelte";

  const de = getIntlayer("GigSectionNav", "de");
  const en = getIntlayer("GigSectionNav", "en");

  const { Story } = defineMeta({
    title: "Gig/GigSectionNav",
    component: GigSectionNav,
    args: { filled: ["timetable", "tech", "deal"], active: "tech" },
  });
</script>

<Story
  name="Rail"
  play={async ({ canvas }) => {
    await page.viewport(1280, 900);
    const rail = within(canvas.getByRole("navigation", { name: de.onThisPage }));
    await expect(rail.getByText(de.groups.supplies.title)).toBeVisible();
    await expect(rail.getByRole("link", { name: de.sections.timetable })).toHaveAttribute(
      "href",
      "#timetable",
    );
    await expect(
      rail.getByRole("link", {
        name: new RegExp(`^${de.sections.accommodation}\\s*, ${de.empty}$`, "u"),
      }),
    ).toBeVisible();
    await expect(rail.getByRole("link", { name: de.sections.tech })).toHaveAttribute(
      "aria-current",
      "location",
    );
  }}
/>

<Story
  name="Chips"
  play={async ({ canvas }) => {
    await page.viewport(390, 844);
    const chips = within(canvas.getByRole("navigation", { name: de.groupsLabel }));
    await expect(chips.getByRole("link", { name: de.groups.flow.title })).toHaveAttribute(
      "href",
      "#group-flow",
    );
    await expect(chips.getByRole("link", { name: de.groups.supplies.title })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await page.viewport(1280, 900);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await page.viewport(1280, 900);
    await expect(canvas.getByRole("navigation", { name: en.onThisPage })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.sections.deal })).toBeVisible();
  }}
/>
