<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Label from "./Label.svelte";

  const { Story } = defineMeta({ title: "UI/Label" });

  const legend = faker.lorem.words(1);
  const option = faker.lorem.words(2);
  const group = faker.lorem.words(3);
  const text = faker.lorem.words(4);
</script>

<Story
  name="Legend"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: legend })).toBeVisible();
  }}
>
  <fieldset>
    <Label as="legend">{legend}</Label>
    <label><input type="radio" name="status" value="option" /> {option}</label>
  </fieldset>
</Story>

<Story
  name="LabelsAGroup"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: group })).toBeVisible();
  }}
>
  <div role="group" aria-labelledby="group-label">
    <Label id="group-label">{group}</Label>
  </div>
</Story>

<Story
  name="Text"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText(text)).toBeVisible();
  }}
>
  <Label>{text}</Label>
</Story>
