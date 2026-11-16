<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import LogoForm from "./LogoForm.svelte";

  const de = getIntlayer("LogoForm", "de");
  const en = getIntlayer("LogoForm", "en");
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
    title: "Settings/LogoForm",
    component: LogoForm,
    args: { bandName, logoVersion: null, error: undefined },
    parameters: asRole("admin"),
  });
</script>

<Story
  name="No logo"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(bandName)).toBeVisible();
    await expect(canvas.queryByRole("img", { name: bandName })).toBeNull();
    await expect(canvas.getByLabelText(de.upload)).toHaveAttribute(
      "accept",
      "image/svg+xml,image/png",
    );
    await expect(canvas.getByText(de.hint)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.remove })).toBeNull();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/logo");
  }}
/>

<Story
  name="With logo"
  args={{ logoVersion: 4 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: bandName })).toHaveAttribute(
      "src",
      "/branding/logo?v=4",
    );
    await expect(canvas.getByLabelText(de.replace)).toBeVisible();
    const remove = canvas.getByRole("button", { name: de.remove });
    await expect(remove).toHaveAttribute("formaction", "?/removeLogo");
  }}
/>

<Story
  name="Picking a valid file uploads it"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const logo = new File(["<svg/>"], "logo.svg", { type: "image/svg+xml" });

    await userEvent.upload(canvas.getByLabelText(de.upload), logo);

    await expect(submits()).toBe(1);
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="Too large file is rejected in the browser"
  args={{ logoVersion: 2 }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const submits = countSubmits(canvasElement);
    const big = new File(["x".repeat(600 * 1024)], "logo.png", { type: "image/png" });

    await userEvent.upload(canvas.getByLabelText(de.replace), big);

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
    await expect(canvas.getByLabelText(de.upload)).toHaveAccessibleDescription(
      expect.stringContaining(serverError),
    );
  }}
/>

<Story
  name="Browser error clears on the next submit"
  args={{ logoVersion: 2 }}
  play={async ({ canvas, userEvent }) => {
    const big = new File(["x".repeat(600 * 1024)], "logo.png", { type: "image/png" });
    await userEvent.upload(canvas.getByLabelText(de.replace), big);
    await expect(await canvas.findByRole("alert")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.remove }));

    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ logoVersion: 1 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.remove })).toBeVisible();
    await expect(canvas.getByText(en.hint)).toBeVisible();
  }}
/>
