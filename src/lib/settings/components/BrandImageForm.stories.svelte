<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import BrandImageForm from "./BrandImageForm.svelte";

  const de = getIntlayer("BrandImageForm", "de");
  const en = getIntlayer("BrandImageForm", "en");
  const messages = getIntlayer("messages", "de");
  const bandName = faker.music.artist();
  const serverError = faker.lorem.sentence();

  function countSubmits(canvasElement: HTMLElement): () => number {
    let count = 0;
    canvasElement.querySelector("form")?.addEventListener("submit", () => {
      count += 1;
    });
    return () => count;
  }

  const { Story } = defineMeta({
    title: "Settings/BrandImageForm",
    component: BrandImageForm,
    args: { kind: "logo", bandName, version: null, error: undefined },
    parameters: asRole("admin"),
  });
</script>

<Story
  name="No logo"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(bandName)).toBeVisible();
    await expect(canvas.queryByRole("img", { name: bandName })).toBeNull();
    await expect(canvas.getByLabelText(de.logo.upload)).toHaveAttribute(
      "accept",
      "image/svg+xml,image/png",
    );
    await expect(canvas.getByText(de.logo.hint)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.remove })).toBeNull();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/logo");
  }}
/>

<Story
  name="With logo"
  args={{ version: 4 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: bandName })).toHaveAttribute(
      "src",
      "/branding/logo?v=4",
    );
    await expect(canvas.getByLabelText(de.logo.replace)).toBeVisible();
    const remove = canvas.getByRole("button", { name: de.remove });
    await expect(remove).toHaveAttribute("formaction", "?/removeLogo");
  }}
/>

<Story
  name="Picking a valid file uploads it"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const logo = new File(["<svg/>"], "logo.svg", { type: "image/svg+xml" });

    await userEvent.upload(canvas.getByLabelText(de.logo.upload), logo);

    await expect(submits()).toBe(1);
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="A file the server refused can be picked again"
  args={{ error: serverError }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const logo = new File(["<svg/>"], "logo.svg", { type: "image/svg+xml" });

    await userEvent.upload(canvas.getByLabelText(de.logo.upload), logo);
    await userEvent.upload(canvas.getByLabelText(de.logo.upload), logo);

    await expect(submits()).toBe(2);
  }}
/>

<Story
  name="Too large file is rejected in the browser"
  args={{ version: 2 }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const big = new File(["x".repeat(600 * 1024)], "logo.png", { type: "image/png" });

    await userEvent.upload(canvas.getByLabelText(de.logo.replace), big);

    await expect(await canvas.findByText(messages.validation.logoTooLarge)).toBeVisible();
    await expect(submits()).toBe(0);
    await expect(canvas.getByRole("img", { name: bandName })).toBeVisible();
  }}
/>

<Story
  name="Server error"
  args={{ error: serverError }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(serverError);
    await expect(canvas.getByLabelText(de.logo.upload)).toHaveAccessibleDescription(
      expect.stringContaining(serverError),
    );
  }}
/>

<Story
  name="Browser error clears on the next submit"
  args={{ version: 2 }}
  play={async ({ canvas, userEvent }) => {
    const big = new File(["x".repeat(600 * 1024)], "logo.png", { type: "image/png" });
    await userEvent.upload(canvas.getByLabelText(de.logo.replace), big);
    await expect(await canvas.findByRole("alert")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.remove }));

    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ version: 1 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.remove })).toBeVisible();
    await expect(canvas.getByText(en.logo.hint)).toBeVisible();
  }}
/>

<Story
  name="No icon"
  args={{ kind: "icon" }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
    await expect(canvas.getByLabelText(de.icon.upload)).toHaveAttribute("accept", "image/png");
    await expect(canvas.getByText(de.icon.hint)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.remove })).toBeNull();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/icon");
  }}
/>

<Story
  name="With icon"
  args={{ kind: "icon", version: 2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: bandName })).toHaveAttribute(
      "src",
      "/favicon.svg?v=2",
    );
    await expect(canvas.getByLabelText(de.icon.replace)).toBeVisible();
    const remove = canvas.getByRole("button", { name: de.remove });
    await expect(remove).toHaveAttribute("formaction", "?/removeIcon");
  }}
/>

<Story
  name="Picking an icon uploads it"
  args={{ kind: "icon" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const icon = new File(["png"], "icon.png", { type: "image/png" });

    await userEvent.upload(canvas.getByLabelText(de.icon.upload), icon);

    await expect(submits()).toBe(1);
  }}
/>

<Story
  name="Icon in English"
  globals={{ locale: "en" }}
  args={{ kind: "icon" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.icon.label)).toBeVisible();
    await expect(canvas.getByText(en.icon.hint)).toBeVisible();
  }}
/>
