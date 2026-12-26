<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fireEvent } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";
  import { buildBranding } from "#lib/testing/settingsFixtures.js";

  import BrandingCard from "./BrandingCard.svelte";

  const de = getIntlayer("BrandingCard", "de");
  const en = getIntlayer("BrandingCard", "en");
  const branding = buildBranding({ brandColor: "#2e8b57" });
  const invalid = faker.lorem.sentence();
  const reload = faker.lorem.word();

  let reloaded = $state(branding);

  const accentOf = (canvasElement: HTMLElement) => {
    const sample = [...canvasElement.querySelectorAll("[data-brand] span")].find(
      (element) => element.textContent?.trim() === de.previewButton,
    );
    return sample ? getComputedStyle(sample).backgroundColor : "";
  };

  const { Story } = defineMeta({
    title: "Settings/BrandingCard",
    component: BrandingCard,
    args: { branding, errors: {} },
    parameters: asRole("admin"),
  });
</script>

<Story
  name="Admin"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByLabelText(de.bandName)).toHaveValue(branding.bandName);
    await expect(canvas.getByText(de.bandNameHint)).toBeVisible();
    const color = canvas.getByRole("group", { name: de.color });
    await expect(color).toHaveAccessibleDescription(de.colorHint);
    await expect(canvas.getByLabelText(de.colorHex)).toHaveValue("#2e8b57");
    await expect(canvas.getByLabelText(de.colorPicker)).toHaveValue("#2e8b57");
    await expect(canvasElement.querySelector("[data-brand]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/branding");
  }}
/>

<Story
  name="Preview follows the color"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const green = accentOf(canvasElement);

    await fireEvent.input(canvas.getByLabelText(de.colorPicker), {
      target: { value: "#2f5bb0" },
    });

    await expect(canvas.getByLabelText(de.colorHex)).toHaveValue("#2f5bb0");
    await expect(green).not.toBe("");
    await expect(accentOf(canvasElement)).not.toBe(green);

    await userEvent.click(canvas.getByRole("button", { name: de.reset }));

    await expect(canvas.getByLabelText(de.colorHex)).toHaveValue("#933D83");
    await expect(canvas.getByLabelText(de.colorPicker)).toHaveValue("#933d83");
  }}
/>

<Story
  name="Half-typed hex keeps the last preview"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const green = accentOf(canvasElement);
    const hex = canvas.getByLabelText(de.colorHex);

    await userEvent.clear(hex);
    await userEvent.type(hex, "#2f5");

    await expect(accentOf(canvasElement)).toBe(green);
    await expect(canvas.getByLabelText(de.colorPicker)).toHaveValue("#2e8b57");
  }}
/>

<Story
  name="Reset keeps the picked color"
  play={async ({ canvas, canvasElement }) => {
    const picker = canvas.getByLabelText(de.colorPicker);
    await fireEvent.input(picker, { target: { value: "#2f5bb0" } });

    canvasElement.querySelector("form")?.reset();

    await expect(picker).toHaveValue("#2f5bb0");
  }}
/>

<Story
  name="Unsaved color survives a reload of the page data"
  asChild
  play={async ({ canvas, userEvent }) => {
    await fireEvent.input(canvas.getByLabelText(de.colorPicker), {
      target: { value: "#2f5bb0" },
    });

    await userEvent.click(canvas.getByRole("button", { name: reload }));

    await expect(canvas.getByLabelText(de.colorHex)).toHaveValue("#2f5bb0");
  }}
>
  <BrandingCard branding={reloaded} errors={{}} />
  <button type="button" onclick={() => (reloaded = { ...reloaded })}>{reload}</button>
</Story>

<Story
  name="Invalid"
  args={{ errors: { bandName: invalid, brandColor: invalid } }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(invalid)).toHaveLength(2);
    await expect(canvas.getByLabelText(de.bandName)).toHaveAttribute("aria-invalid", "true");
    const hex = canvas.getByLabelText(de.colorHex);
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await expect(hex).toHaveAccessibleDescription(invalid);
  }}
/>

<Story
  name="Logo rejected by the server"
  args={{ branding: { ...branding, logoVersion: 1 }, logoError: invalid }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: branding.bandName })).toBeVisible();
    await expect(canvas.getByText(invalid)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByLabelText(en.bandName)).toHaveValue(branding.bandName);
    await expect(canvas.getByRole("button", { name: en.reset })).toBeVisible();
  }}
/>
