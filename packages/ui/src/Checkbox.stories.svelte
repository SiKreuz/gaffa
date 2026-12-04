<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Checkbox from "./Checkbox.svelte";

  const label = faker.lorem.words(3);

  const { Story } = defineMeta({
    title: "UI/Checkbox",
    component: Checkbox,
    args: { name: "riderSent", label },
  });
</script>

<Story
  name="Unchecked"
  play={async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: label });
    await expect(box).not.toBeChecked();
    await userEvent.click(canvas.getByText(label));
    await expect(box).toBeChecked();
  }}
/>

<Story
  name="Checked"
  args={{ checked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: label })).toBeChecked();
  }}
/>

<Story
  name="HiddenLabel"
  args={{ hideLabel: true }}
  play={async ({ canvas }) => {
    const box = canvas.getByRole("checkbox", { name: label });
    await expect(box).toBeVisible();
    await expect(canvas.getByText(label).getBoundingClientRect().width).toBeLessThanOrEqual(1);
  }}
/>
