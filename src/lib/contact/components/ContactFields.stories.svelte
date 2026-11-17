<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildContact } from "#lib/testing/fixtures.js";

  import ContactFields from "./ContactFields.svelte";

  const contact = buildContact({ roles: ["booker", "tech"] });

  const { Story } = defineMeta({ title: "Contact/ContactFields", component: ContactFields });

  const de = getIntlayer("ContactFields", "de");
  const en = getIntlayer("ContactFields", "en");
  const roles = { de: getIntlayer("RolesInput", "de"), en: getIntlayer("RolesInput", "en") };
</script>

<Story
  name="Empty"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.name })).toBeRequired();
    await expect(posted(canvasElement, "roles")).toStrictEqual([]);
  }}
/>

<Story
  name="Filled"
  args={{ contact }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(contact.name);
    await expect(canvas.getByRole("textbox", { name: de.email })).toHaveValue(contact.email);
    await expect(
      canvas.getByRole("button", {
        name: `${de.roles} ${roles.de.contactRole.booker}, ${roles.de.contactRole.tech}`,
      }),
    ).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{
    contact,
    values: { name: "", roles: JSON.stringify(["onSite"]) },
    errors: { name: "Bitte einen Namen angeben" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Namen angeben")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: `${de.roles} ${roles.de.contactRole.onSite}` }),
    ).toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ contact }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.phone })).toHaveValue(contact.phone);
    await expect(canvas.getByRole("textbox", { name: en.email })).toHaveValue(contact.email);
    await expect(
      canvas.getByRole("button", {
        name: `${en.roles} ${roles.en.contactRole.booker}, ${roles.en.contactRole.tech}`,
      }),
    ).toBeVisible();
  }}
/>

<Story
  name="MaxLengths"
  play={async ({ canvas }) => {
    for (const [name, max] of [
      [de.phone, 100],
      [de.email, 200],
      [de.notes, 5000],
    ] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>
