<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";

  import RolesInput from "./RolesInput.svelte";

  const { Story } = defineMeta({
    title: "Contact/RolesInput",
    component: RolesInput,
    args: { roles: ["booker", "tech"] },
  });

  const de = getIntlayer("RolesInput", "de");
  const en = getIntlayer("RolesInput", "en");
  const trigger = (roles: string) => ({ name: `${de.roles} ${roles}` });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", trigger(`${de.contactRole.booker}, ${de.contactRole.tech}`)),
    ).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech"]);
  }}
/>

<Story
  name="Empty"
  args={{ roles: [] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", trigger(de.choose))).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual([]);
  }}
/>

<Story
  name="Offers every role"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(`^${de.roles}`, "u") }));

    await expect(canvas.getByRole("checkbox", { name: de.contactRole.booker })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.contactRole.onSite })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: de.contactRole.tech })).toBeChecked();
  }}
/>

<Story
  name="Adds a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(`^${de.roles}`, "u") }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.contactRole.onSite }));

    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "onSite", "tech"]);
  }}
/>

<Story
  name="Removes a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(`^${de.roles}`, "u") }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.contactRole.booker }));

    await expect(canvas.getByRole("button", trigger(de.contactRole.tech))).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["tech"]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(`^${en.roles}`, "u") }));
    await userEvent.click(canvas.getByRole("checkbox", { name: en.contactRole.onSite }));

    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "onSite", "tech"]);
  }}
/>
