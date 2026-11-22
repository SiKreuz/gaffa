<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildContact } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ContactEdit from "./ContactEdit.svelte";

  const contact = buildContact();
  const back = { href: "/acts/0195f0a4-7b3c-7d2e-9f10-aaaaaaaaaaaa", label: "Mondfabrik" };
  const nameError = "Bitte einen Namen angeben";

  const { Story } = defineMeta({
    title: "Contact/ContactEdit",
    component: ContactEdit,
    args: { contact, back },
  });

  const de = getIntlayer("ContactEdit", "de");
  const en = getIntlayer("ContactEdit", "en");
  const fields = getIntlayer("ContactFields", "de");
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: contact.name })).toBeVisible();
    await expect(canvas.getByRole("link", { name: back.label })).toHaveAttribute("href", back.href);
    const name = canvas.getByRole("textbox", { name: fields.name });
    await expect(name).toHaveValue(contact.name);
    await expect(name.closest("form")).toHaveAttribute("action", "?/update");
    await expect(canvas.getByRole("button", { name: de.deleteContact })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { name: nameError } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(nameError)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.deleteContact })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.deleteContact })).toBeVisible();
  }}
/>
