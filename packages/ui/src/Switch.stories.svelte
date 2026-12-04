<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import Switch from "./Switch.svelte";

  const label = faker.lorem.words(3);

  const { Story } = defineMeta({
    title: "UI/Switch",
    component: Switch,
    args: { name: "onEveryGig", label, onchange: fn() },
  });
</script>

<Story
  name="Off"
  play={async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch", { name: label });
    await expect(toggle).not.toBeChecked();

    await userEvent.click(canvas.getByText(label));

    await expect(toggle).toBeChecked();
    await expect(args.onchange).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="On"
  args={{ checked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: label })).toBeChecked();
  }}
/>

<Story
  name="Keyboard"
  play={async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch", { name: label });

    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");

    await expect(toggle).toBeChecked();
  }}
/>

<Story
  name="Disabled"
  args={{ disabled: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: label })).toBeDisabled();
  }}
/>
