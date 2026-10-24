<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";

  const { Story } = defineMeta({ title: "Components/Field", component: Field });
</script>

{#snippet template(args: { label: string; hint?: string; error?: string })}
  <Field id="field" {...args}><input id="field" class="input" /></Field>
{/snippet}

<Story
  name="WithHint"
  args={{ label: "Gage", hint: "In Euro" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText("Gage")).toBeVisible();
    await expect(canvas.getByText("In Euro")).toBeVisible();
  }}
/>

<Story
  name="WithError"
  args={{ label: "Gage", hint: "In Euro", error: "Bitte eine Zahl eingeben" }}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte eine Zahl eingeben")).toBeVisible();
    await expect(canvas.queryByText("In Euro")).toBeNull();
  }}
/>
