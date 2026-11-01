<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildContact } from "#lib/testing/fixtures.js";

  import ContactFields from "./ContactFields.svelte";

  const contact = buildContact({ roles: ["Booker", "Technik"] });

  const { Story } = defineMeta({ title: "Contact/ContactFields", component: ContactFields });
</script>

<Story
  name="Empty"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: "Name" })).toBeRequired();
    await expect(posted(canvasElement, "roles")).toStrictEqual([]);
  }}
/>

<Story
  name="Filled"
  args={{ contact }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue(contact.name);
    await expect(canvas.getByRole("textbox", { name: "E-Mail" })).toHaveValue(contact.email);
    await expect(canvas.getByText("Booker")).toBeVisible();
    await expect(canvas.getByText("Technik")).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{
    contact,
    values: { name: "", roles: JSON.stringify(["Promoter"]) },
    errors: { name: "Bitte einen Namen angeben" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Namen angeben")).toBeVisible();
    await expect(canvas.getByText("Promoter")).toBeVisible();
    await expect(canvas.queryByText("Booker")).toBeNull();
  }}
/>
