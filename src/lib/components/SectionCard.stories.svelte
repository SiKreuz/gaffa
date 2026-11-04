<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import Button from "@gigorga/ui/Button.svelte";
  import { Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import SectionCard from "./SectionCard.svelte";

  const { Story } = defineMeta({ title: "Components/SectionCard" });

  const title = faker.lorem.word();
  const description = faker.lorem.words(3);
  const action = faker.lorem.word();
  const body = faker.lorem.sentence();
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: title })).toBeVisible();
    await expect(canvas.getByText(description)).toBeVisible();
    await expect(canvas.getByRole("button", { name: action })).toBeVisible();
  }}
>
  <SectionCard id="band" {title} icon={Settings} {description}>
    {#snippet actions()}
      <Button size="sm">{action}</Button>
    {/snippet}
    <p class="text-sm">{body}</p>
  </SectionCard>
</Story>
