<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Textarea from "./Textarea.svelte";

  const { Story } = defineMeta({ title: "UI/Textarea" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole("textbox", { name: "Notizen" });
    await expect(textarea).toHaveValue("Bühne links");
    await userEvent.type(textarea, ", Rampe");
    await expect(textarea).toHaveValue("Bühne links, Rampe");
  }}
>
  <Field label="Notizen"><Textarea name="notes" value="Bühne links" /></Field>
</Story>
