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
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(de.contactRole.booker)).toBeVisible();
    await expect(canvas.getByText(de.contactRole.tech)).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech"]);
  }}
/>

<Story
  name="Custom role"
  args={{ roles: ["Merch"] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Merch")).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["Merch"]);
  }}
/>

<Story
  name="Empty"
  args={{ roles: [] }}
  play={async ({ canvasElement }) => {
    await expect(posted(canvasElement, "roles")).toStrictEqual([]);
  }}
/>

<Story
  name="Suggests the role labels"
  play={async ({ canvasElement }) => {
    const options = [...canvasElement.querySelectorAll("datalist option")].map((option) =>
      option.getAttribute("value"),
    );

    await expect(options).toStrictEqual(Object.values(de.contactRole));
  }}
/>

<Story
  name="Adds a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: de.role });
    await userEvent.type(input, `${de.contactRole.promoter}{Enter}`);

    await expect(canvas.getByText(de.contactRole.promoter)).toBeVisible();
    await expect(input).toHaveValue("");
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "promoter"]);
  }}
/>

<Story
  name="Adds a custom role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: de.role }), "Merch{Enter}");

    await expect(canvas.getByText("Merch")).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "Merch"]);
  }}
/>

<Story
  name="Posts a role that is still typed"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: de.role }), "Promoter");

    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "promoter"]);
  }}
/>

<Story
  name="Removes a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: de.removeRole({ role: de.contactRole.booker }) }),
    );

    await expect(canvas.queryByText(de.contactRole.booker)).toBeNull();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["tech"]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(en.contactRole.tech)).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: en.removeRole({ role: en.contactRole.booker }) }),
    ).toBeVisible();

    await userEvent.type(
      canvas.getByRole("combobox", { name: en.role }),
      `${en.contactRole.onSite}{Enter}`,
    );

    await expect(canvas.getByText(en.contactRole.onSite)).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "onSite"]);
  }}
/>
