<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import LanguageToggle from "./LanguageToggle.svelte";

  const { Story } = defineMeta({ title: "I18n/LanguageToggle", component: LanguageToggle });

  const de = getIntlayer("LanguageToggle", "de");
  const en = getIntlayer("LanguageToggle", "en");
</script>

<Story
  name="German"
  play={async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: de.label });
    const german = canvas.getByRole("button", { name: "Deutsch" });
    const english = canvas.getByRole("button", { name: "English" });

    await expect(group.closest("form")).toHaveAttribute("action", "/locale");
    await expect(german).toHaveAttribute("aria-pressed", "true");
    await expect(english).toHaveAttribute("aria-pressed", "false");
    await expect(english).toHaveAttribute("name", "locale");
    await expect(english).toHaveAttribute("value", "en");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.label })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="OnSidebar"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Deutsch" })).toHaveTextContent("DE");
  }}
>
  <div class="w-56 bg-side p-3">
    <LanguageToggle compact tone="side" />
  </div>
</Story>
