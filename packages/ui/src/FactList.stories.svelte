<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Fact from "./Fact.svelte";
  import FactList from "./FactList.svelte";

  const { Story } = defineMeta({ title: "UI/FactList" });

  const first = faker.lorem.words(1);
  const second = faker.lorem.words(2);
  const third = faker.lorem.words(3);
  const fourth = faker.lorem.words(4);
  const fifth = faker.lorem.words(5);
  const firstValue = faker.lorem.words(6);
  const secondValue = faker.lorem.words(7);
  const thirdValue = faker.lorem.words(8);
  const fourthValue = faker.lorem.words(9);
  const count = String(faker.number.int({ min: 1, max: 9 }));
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("term")).toHaveLength(3);
    await expect(canvas.getByText(first)).toBeVisible();
    await expect(canvas.getByText(firstValue)).toBeVisible();
  }}
>
  <FactList>
    <Fact label={first}>{firstValue}</Fact>
    <Fact label={second}>{secondValue}</Fact>
    <Fact label={third} wide muted>{thirdValue}</Fact>
  </FactList>
</Story>

<Story
  name="TwoColumns"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText(fourthValue)).toBeVisible();
  }}
>
  <FactList columns={2}>
    <Fact label={fourth}>{fourthValue}</Fact>
    <Fact label={fifth}>{count}</Fact>
  </FactList>
</Story>
