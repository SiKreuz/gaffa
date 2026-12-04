<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import PageTitle from "./PageTitle.svelte";

  const { Story } = defineMeta({ title: "UI/PageTitle" });

  const title = faker.lorem.words(2);
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: title })).toBeVisible();
  }}
>
  <PageTitle>{title}</PageTitle>
</Story>
