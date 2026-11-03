<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { cardPaddings } from "./card.js";
  import Card from "./Card.svelte";

  const { Story } = defineMeta({ title: "UI/Card" });
</script>

<Story
  name="Section"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Band" })).toBeVisible();
  }}
>
  <Card as="section" padding="lg" aria-labelledby="band-title">
    <h2 id="band-title" class="font-semibold">Band</h2>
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
    <li class="p-4">Erster</li>
    <li class="p-4">Zweiter</li>
  </Card>
</Story>

<Story name="Paddings" asChild>
  <div class="flex flex-col gap-3">
    {#each cardPaddings as padding (padding)}
      <Card {padding}>{padding}</Card>
    {/each}
  </div>
</Story>
