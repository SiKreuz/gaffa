<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Textarea from "./Textarea.svelte";

  const { Story } = defineMeta({ title: "UI/Textarea" });

  const label = faker.lorem.words(2);
  const value = faker.lorem.words(3);
  const added = ` ${faker.lorem.words(2)}`;
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole("textbox", { name: label });
    await expect(textarea).toHaveValue(value);
    await userEvent.type(textarea, added);
    await expect(textarea).toHaveValue(`${value}${added}`);
  }}
>
  <Field {label}><Textarea name="notes" {value} /></Field>
</Story>
