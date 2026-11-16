<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBranding } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import BrandingCard from "./BrandingCard.svelte";

  const de = getIntlayer("BrandingCard", "de");
  const en = getIntlayer("BrandingCard", "en");
  const branding = buildBranding();
  const invalid = faker.lorem.sentence();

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
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/branding");
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { bandName: invalid } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(invalid)).toBeVisible();
    await expect(canvas.getByLabelText(de.bandName)).toHaveAttribute("aria-invalid", "true");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByLabelText(en.bandName)).toHaveValue(branding.bandName);
  }}
/>
