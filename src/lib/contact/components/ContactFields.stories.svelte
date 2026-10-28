<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildContact } from "#lib/testing/fixtures.js";

  import ContactFields from "./ContactFields.svelte";

  const contact = buildContact();

  const { Story } = defineMeta({ title: "Contact/ContactFields", component: ContactFields });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: "Name" })).toBeRequired();
  }}
/>

<Story
  name="Filled"
  args={{ contact }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue(contact.name);
    await expect(canvas.getByRole("textbox", { name: "E-Mail" })).toHaveValue(contact.email);
  }}
/>

<Story
  name="Invalid"
  args={{ values: { name: "" }, errors: { name: "Bitte einen Namen angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Namen angeben")).toBeVisible();
  }}
/>
