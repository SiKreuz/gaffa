<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Input from "./Input.svelte";
  import MultiSelect from "./MultiSelect.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/Field", component: Field });

  const label = faker.lorem.words(1);
  const otherLabel = faker.lorem.words(2);
  const hint = faker.lorem.sentence(5);
  const error = faker.lorem.sentence(6);
  const longChoice = faker.lorem.words(14);
</script>

{#snippet template(args: { label: string; hint?: string; error?: string })}
  <Field {...args}><Input name="fee" /></Field>
{/snippet}

<Story
  name="WithHint"
  args={{ label, hint }}
  {template}
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText(label);
    await expect(input).toBeVisible();
    await expect(input).toHaveAccessibleDescription(hint);
    await expect(input).not.toHaveAttribute("aria-invalid");
  }}
/>

<Story
  name="WithError"
  args={{ label, hint, error }}
  {template}
  play={async ({ canvas }) => {
    const input = canvas.getByLabelText(label);
    await expect(input).toHaveAccessibleDescription(error);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.queryByText(hint)).toBeNull();
  }}
/>

<Story
  name="GeneratedId"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(otherLabel)).toBeVisible();
  }}
>
  <Field label={otherLabel}><Input name="notes" /></Field>
</Story>

<Story
  name="LongSelectionInAGridOnAPhone"
  asChild
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(label)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  <div class="grid gap-3">
    <Field {label}>
      <MultiSelect options={[{ value: "long", label: longChoice }]} value={["long"]} />
    </Field>
  </div>
</Story>
