<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import NavTab from "./NavTab.svelte";
  import NavTabs from "./NavTabs.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/NavTabs" });

  const label = faker.lorem.words(2);
  const tabs = Array.from({ length: 4 }, () => faker.string.alpha(13));
  const current = tabs.at(-1) ?? "";
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: label })).toBeVisible();
    await expect(canvas.getByRole("link", { name: current })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: tabs[0] })).not.toHaveAttribute("aria-current");
  }}
>
  <NavTabs {label}>
    {#each tabs as tab (tab)}
      <NavTab href="?tab={tab}" active={tab === current}>{tab}</NavTab>
    {/each}
  </NavTabs>
</Story>

<Story
  name="OnASmallPhone"
  asChild
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
    const tab = canvas.getByRole("link", { name: current }).getBoundingClientRect();
    await expect(tab.right).toBeLessThanOrEqual(canvasElement.getBoundingClientRect().right + 1);
  }}
>
  <NavTabs {label}>
    {#each tabs as tab (tab)}
      <NavTab href="?tab={tab}" active={tab === current}>{tab}</NavTab>
    {/each}
  </NavTabs>
</Story>
