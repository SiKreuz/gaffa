<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import GigSectionNav from "./GigSectionNav.svelte";

  const de = getIntlayer("GigSectionNav", "de");
  const en = getIntlayer("GigSectionNav", "en");
  const page = getIntlayer("OnThisPage", "de");
  const pageEn = getIntlayer("OnThisPage", "en");

  const { Story } = defineMeta({
    title: "Gig/GigSectionNav",
    component: GigSectionNav,
    args: { filled: ["timetable", "tech", "deal"], active: "tech" },
  });
</script>

<Story
  name="Rail"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    const rail = within(canvas.getByRole("navigation", { name: page.onThisPage }));
    await expect(rail.getByText(de.groups.supplies.title)).toBeVisible();
    await expect(rail.getByRole("link", { name: de.sections.timetable })).toHaveAttribute(
      "href",
      "#timetable",
    );
    await expect(
      rail.getByRole("link", {
        name: new RegExp(`^${de.sections.accommodation}\\s*, ${page.empty}$`, "u"),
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
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    const chips = within(canvas.getByRole("navigation", { name: de.groupsLabel }));
    await expect(chips.getByRole("link", { name: de.groups.flow.title })).toHaveAttribute(
      "href",
      "#group-flow",
    );
    await expect(chips.getByRole("link", { name: de.groups.supplies.title })).toHaveAttribute(
      "aria-current",
      "location",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en", viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: pageEn.onThisPage })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.sections.deal })).toBeVisible();
  }}
/>
