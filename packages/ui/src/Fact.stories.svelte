<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Fact from "./Fact.svelte";
  import FactList from "./FactList.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/Fact" });

  const label = faker.lorem.words(1);
  const mutedLabel = faker.lorem.words(2);
  const value = String(faker.number.int({ min: 1, max: 1000 }));
  const mutedValue = String(faker.number.int({ min: 1, max: 1000 }));
  const unbroken = `https://${faker.string.alpha(90)}.example`;
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("term")).toHaveTextContent(label);
    await expect(canvas.getByRole("definition")).toHaveTextContent(value);
  }}
>
  <dl class="grid gap-4 sm:grid-cols-2">
    <Fact {label}>{value}</Fact>
  </dl>
</Story>

<Story
  name="Muted"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("definition")).toHaveTextContent(mutedValue);
  }}
>
  <dl class="grid gap-4 sm:grid-cols-2">
    <Fact label={mutedLabel} muted>{mutedValue}</Fact>
  </dl>
</Story>

<Story
  name="UnbrokenValueOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(unbroken)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <FactList>
    <Fact {label}>{value}</Fact>
    <Fact label={mutedLabel}>{unbroken}</Fact>
  </FactList>
</Story>
