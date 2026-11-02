<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";

  import RolesInput from "./RolesInput.svelte";

  const { Story } = defineMeta({
    title: "Contact/RolesInput",
    component: RolesInput,
    args: { roles: ["booker", "tech"] },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Booker")).toBeVisible();
    await expect(canvas.getByText("Technik")).toBeVisible();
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

    await expect(options).toStrictEqual([
      "Veranstalter",
      "Booker",
      "Ansprechpartner vor Ort",
      "Technik",
      "Promoter",
    ]);
  }}
/>

<Story
  name="Adds a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Rolle" }), "Promoter{Enter}");

    await expect(canvas.getByText("Promoter")).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: "Rolle" })).toHaveValue("");
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "promoter"]);
  }}
/>

<Story
  name="Adds a custom role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Rolle" }), "Merch{Enter}");

    await expect(canvas.getByText("Merch")).toBeVisible();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "Merch"]);
  }}
/>

<Story
  name="Posts a role that is still typed"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Rolle" }), "Promoter");

    await expect(posted(canvasElement, "roles")).toStrictEqual(["booker", "tech", "promoter"]);
  }}
/>

<Story
  name="Removes a role"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Booker entfernen" }));

    await expect(canvas.queryByText("Booker")).toBeNull();
    await expect(posted(canvasElement, "roles")).toStrictEqual(["tech"]);
  }}
/>
