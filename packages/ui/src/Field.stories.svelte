<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Input from "./Input.svelte";

  const { Story } = defineMeta({ title: "UI/Field", component: Field });
</script>

{#snippet template(args: { label: string; hint?: string; error?: string })}
  <Field {...args}><Input name="fee" /></Field>
{/snippet}

<Story
  name="WithHint"
  args={{ label: "Gage", hint: "In Euro" }}
  {template}
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText("Gage");
    await expect(input).toBeVisible();
    await expect(input).toHaveAccessibleDescription("In Euro");
    await expect(input).not.toHaveAttribute("aria-invalid");
  }}
/>

<Story
  name="WithError"
  args={{ label: "Gage", hint: "In Euro", error: "Bitte eine Zahl eingeben" }}
  {template}
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText("Gage");
    await expect(input).toHaveAccessibleDescription("Bitte eine Zahl eingeben");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.queryByText("In Euro")).toBeNull();
  }}
/>

<Story
  name="GeneratedId"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText("Notizen")).toBeVisible();
  }}
>
  <Field label="Notizen"><Input name="notes" /></Field>
</Story>
