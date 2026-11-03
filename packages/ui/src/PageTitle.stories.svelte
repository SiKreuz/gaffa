<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import PageTitle from "./PageTitle.svelte";

  const { Story } = defineMeta({ title: "UI/PageTitle" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Venues" })).toBeVisible();
  }}
>
  <PageTitle>Venues</PageTitle>
</Story>
