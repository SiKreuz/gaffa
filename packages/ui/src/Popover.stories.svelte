<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, waitFor } from "storybook/test";
  import { userEvent as realUserEvent } from "vitest/browser";

  import Checkbox from "./Checkbox.svelte";
  import IconButton from "./IconButton.svelte";
  import type { PopoverTrigger } from "./popover.js";
  import Popover from "./Popover.svelte";

  const label = faker.lorem.words(3);
  const triggerLabel = faker.lorem.words(2);
  const option = faker.person.firstName();
  const after = faker.lorem.word();

  const { Story } = defineMeta({
    title: "UI/Popover",
    component: Popover,
    args: { label },
  });
</script>

{#snippet template(args: { label: string })}
  <Popover {...args}>
    {#snippet trigger(attributes: PopoverTrigger)}
      <IconButton {...attributes} label={triggerLabel}>+</IconButton>
    {/snippet}
    <Checkbox label={option} />
  </Popover>
  <button>{after}</button>
{/snippet}

<Story
  name="Closed"
  {template}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: triggerLabel });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("checkbox", { name: option })).toBeNull();
  }}
/>

<Story
  name="Opens"
  {template}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: triggerLabel });
    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("group", { name: label })).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: option })).toBeVisible();
  }}
/>

<Story
  name="Closes when focus leaves"
  {template}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: triggerLabel });
    await userEvent.click(trigger);
    canvas.getByRole("checkbox", { name: option }).focus();

    canvas.getByRole("button", { name: after }).focus();

    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  }}
/>

<Story
  name="Closes on Escape"
  {template}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: triggerLabel });
    await userEvent.click(trigger);
    await realUserEvent.keyboard("{Escape}");

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("group", { name: label })).toBeNull();
  }}
/>
