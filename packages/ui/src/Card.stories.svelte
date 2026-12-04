<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { cardPaddings } from "./card.js";
  import Card from "./Card.svelte";

  const { Story } = defineMeta({ title: "UI/Card" });

  const title = faker.lorem.words(1);
  const first = faker.lorem.words(2);
  const second = faker.lorem.words(3);
</script>

<Story
  name="Section"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: title })).toBeVisible();
  }}
>
  <Card as="section" padding="lg" aria-labelledby="card-title">
    <h2 id="card-title" class="font-semibold">{title}</h2>
  </Card>
</Story>

<Story
  name="List"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  }}
>
  <Card as="ul" divided>
    <li class="p-4">{first}</li>
    <li class="p-4">{second}</li>
  </Card>
</Story>

<Story name="Paddings" asChild>
  <div class="flex flex-col gap-3">
    {#each cardPaddings as padding (padding)}
      <Card {padding}>{padding}</Card>
    {/each}
  </div>
</Story>
