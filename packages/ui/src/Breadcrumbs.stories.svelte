<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Breadcrumbs from "./Breadcrumbs.svelte";

  const { Story } = defineMeta({ title: "UI/Breadcrumbs" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Brotkrumen" });
    await expect(nav).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Gigs" })).toHaveAttribute("href", "/");
    await expect(canvas.getByText("Rockpalast")).toHaveAttribute("aria-current", "page");
  }}
>
  <Breadcrumbs label="Brotkrumen" items={[{ label: "Gigs", href: "/" }]} current="Rockpalast" />
</Story>
