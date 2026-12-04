<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";
  import { userEvent as realUserEvent } from "vitest/browser";

  import Field from "./Field.svelte";
  import MultiSelect from "./MultiSelect.svelte";

  const label = faker.lorem.words(2);
  const named = new RegExp(`^${label}`, "u");
  const placeholder = faker.lorem.words(3);
  const next = faker.lorem.word();
  const options = [
    { value: "red", label: "Rot" },
    { value: "green", label: "Grün" },
    { value: "blue", label: "Blau" },
  ];

  const { Story } = defineMeta({
    title: "UI/MultiSelect",
    component: MultiSelect,
    args: { options, value: [], placeholder, label },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: named });
    await expect(trigger).toHaveTextContent(placeholder);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("checkbox")).toBeNull();
  }}
/>

<Story
  name="Filled"
  args={{ value: ["blue", "red"] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: `${label} Rot, Blau` })).toBeVisible();
  }}
/>

<Story
  name="Opens the options"
  args={{ value: ["green"] }}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: named });
    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("checkbox", { name: "Rot" })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Grün" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Blau" })).toBeVisible();
  }}
/>

<Story
  name="Selects several in option order"
  args={{ onchange: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: named });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Blau" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Rot" }));

    await expect(trigger).toHaveTextContent("Rot, Blau");
    await expect(args.onchange).toHaveBeenLastCalledWith(["red", "blue"]);
  }}
/>

<Story
  name="Deselects"
  args={{ value: ["red", "blue"] }}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: named });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Rot" }));

    await expect(trigger).toHaveTextContent("Blau");
  }}
/>

<Story
  name="Closes on Escape"
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: named });
    await userEvent.click(trigger);
    await realUserEvent.keyboard("{Escape}");

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("checkbox")).toBeNull();
  }}
/>

<Story
  name="Tells when it closes"
  args={{ onclose: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: named }));
    await expect(args.onclose).not.toHaveBeenCalled();

    await realUserEvent.keyboard("{Escape}");

    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Names the options"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: named }));

    await expect(canvas.getByRole("group", { name: label })).toBeVisible();
  }}
/>

<Story
  name="Works with the keyboard"
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: named });
    trigger.focus();
    await realUserEvent.keyboard("{Enter}");
    await realUserEvent.keyboard("{Tab}");

    await expect(canvas.getByRole("checkbox", { name: "Rot" })).toHaveFocus();
    await realUserEvent.keyboard(" ");
    await expect(canvas.getByRole("checkbox", { name: "Rot" })).toBeChecked();
    await realUserEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveTextContent("Rot");
  }}
/>

<Story
  name="Closes when focus leaves"
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: named });
    trigger.focus();
    await realUserEvent.keyboard("{Enter}");
    await realUserEvent.keyboard("{Tab}{Tab}{Tab}{Tab}");

    await expect(canvas.getByRole("button", { name: next })).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }}
>
  {#snippet template(args)}
    <MultiSelect {...args} />
    <button type="button">{next}</button>
  {/snippet}
</Story>

<Story
  name="Labelled by a field"
  args={{ label: undefined, value: ["green"] }}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await expect(trigger).toHaveAccessibleDescription("Grün");
  }}
>
  {#snippet template(args)}
    <Field {label}><MultiSelect {...args} /></Field>
  {/snippet}
</Story>
