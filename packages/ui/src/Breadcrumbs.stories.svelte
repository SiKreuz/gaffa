<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Breadcrumbs from "./Breadcrumbs.svelte";

  const { Story } = defineMeta({ title: "UI/Breadcrumbs" });

  const label = faker.lorem.words(1);
  const parent = faker.lorem.words(2);
  const current = faker.lorem.words(3);
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: label });
    await expect(nav).toBeVisible();
    await expect(canvas.getByRole("link", { name: parent })).toHaveAttribute("href", "/");
    await expect(canvas.getByText(current)).toHaveAttribute("aria-current", "page");
  }}
>
  <Breadcrumbs {label} items={[{ label: parent, href: "/" }]} {current} />
</Story>
