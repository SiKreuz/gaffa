<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Button from "@gaffa/ui/Button.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import EmptyState from "./EmptyState.svelte";

  const { Story } = defineMeta({ title: "Components/EmptyState" });

  const title = faker.lorem.words(3);
  const description = faker.lorem.sentence();
  const action = faker.lorem.words(2);
</script>

<Story
  name="TitleOnly"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: title })).toBeVisible();
  }}
>
  <EmptyState {title} />
</Story>

<Story
  name="WithAction"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText(description)).toBeVisible();
    await expect(canvas.getByRole("button", { name: action })).toBeVisible();
  }}
>
  <EmptyState {title} {description}>
    <Button variant="primary">{action}</Button>
  </EmptyState>
</Story>
