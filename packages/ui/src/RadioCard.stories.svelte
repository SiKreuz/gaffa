<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Label from "./Label.svelte";
  import RadioCard from "./RadioCard.svelte";

  const legend = faker.lorem.words(2);
  const first = { label: faker.lorem.words(3), description: faker.lorem.sentence() };
  const second = { label: faker.lorem.words(3), description: faker.lorem.sentence() };

  const { Story } = defineMeta({ title: "UI/RadioCard" });
</script>

<script lang="ts">
  let group = $state("first");
</script>

<Story
  name="Group"
  asChild
  play={async ({ canvas, userEvent }) => {
    const firstRadio = canvas.getByRole("radio", { name: first.label });
    const secondRadio = canvas.getByRole("radio", { name: second.label });
    await expect(canvas.getByRole("group", { name: legend })).toBeVisible();
    await expect(firstRadio).toBeChecked();
    await expect(firstRadio).toHaveAccessibleDescription(first.description);
    await userEvent.click(canvas.getByText(second.description));
    await expect(secondRadio).toBeChecked();
    await expect(firstRadio).not.toBeChecked();
    await expect(secondRadio).toHaveAttribute("value", "second");
  }}
>
  <fieldset class="flex flex-col gap-2">
    <Label as="legend">{legend}</Label>
    <RadioCard name="choice" value="first" bind:group {...first} />
    <RadioCard name="choice" value="second" bind:group {...second} />
  </fieldset>
</Story>
